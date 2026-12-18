import { clampRequestedDailyDate, computeDailyPuzzles } from '../src/core/daily';
import {
  buildDailyNotificationPayload,
  initialLastNotifiedDate,
  isValidTimeZone,
  normalizePushLocale,
  shouldNotifyAtNoon,
} from './pushSchedule';
import { base64UrlDecode, sendWebPush, type VapidConfig } from './webPush';

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean }>;
  run(): Promise<{ success: boolean }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface ScheduledControllerLike {
  scheduledTime: number;
  cron: string;
}

interface ExecutionContextLike {
  waitUntil(promise: Promise<unknown>): void;
}

interface Env {
  ASSETS: AssetsBinding;
  DB?: D1Database;
  DISCORD_WEBHOOK_URL?: string;
  SLACK_WEBHOOK_URL?: string;
  VAPID_PUBLIC_KEY?: string;
  VAPID_PRIVATE_KEY?: string;
  VAPID_SUBJECT?: string;
}

interface PushSubscriptionRow {
  endpoint: string;
  p256dh: string;
  auth: string;
  timezone: string;
  locale: string;
  last_notified_date: string | null;
}

interface DailyOverrideRow {
  wordle_code: string | null;
  chain_start_code: string | null;
  chain_target_code: string | null;
  country_wordle_code: string | null;
}

function escapeSlackMrkdwn(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function jsonResponse(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

async function handleGetDaily(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const now = new Date();
  const requestedDate = url.searchParams.get('date');
  const dateKey = clampRequestedDailyDate(requestedDate, now);
  const daily = computeDailyPuzzles(dateKey, now);

  if (env.DB) {
    try {
      const override = await env.DB.prepare(
        'SELECT wordle_code, chain_start_code, chain_target_code, country_wordle_code FROM daily_overrides WHERE date = ?',
      )
        .bind(dateKey)
        .first<DailyOverrideRow>();

      if (override) {
        if (override.wordle_code) daily.wordleCode = override.wordle_code;
        if (override.chain_start_code && override.chain_target_code) {
          daily.chainStartCode = override.chain_start_code;
          daily.chainTargetCode = override.chain_target_code;
        }
        if (override.country_wordle_code) {
          daily.countryWordleCode = override.country_wordle_code;
        }
      }
    } catch (err) {
      console.error(
        JSON.stringify({
          event: 'daily_override_lookup_failed',
          date: dateKey,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    }
  }

  return jsonResponse(daily, 200, {
    'Cache-Control': 'public, max-age=60',
  });
}

async function handleBugReport(request: Request, env: Env): Promise<Response> {
  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON body' }, 400);
  }

  // Honeypot check
  if (typeof payload.botcheck === 'string' && payload.botcheck.trim().length > 0) {
    return jsonResponse({ ok: true, id: 'ignored' }, 200);
  }

  const description = typeof payload.description === 'string' ? payload.description.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim().slice(0, 200) : '';
  const game = typeof payload.game === 'string' ? payload.game.trim().slice(0, 100) : '';
  const locale = typeof payload.locale === 'string' ? payload.locale.trim().slice(0, 16) : '';
  const pageUrl = typeof payload.pageUrl === 'string' ? payload.pageUrl.trim().slice(0, 500) : '';
  const viewport = typeof payload.viewport === 'string' ? payload.viewport.trim().slice(0, 40) : '';
  const userAgent =
    typeof payload.userAgent === 'string' ? payload.userAgent.trim().slice(0, 300) : '';

  if (description.length < 5 || description.length > 1500) {
    return jsonResponse({ ok: false, error: 'Description must be between 5 and 1500 characters' }, 400);
  }

  const reportId = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  // Always emit structured JSON log so reports are visible in Cloudflare Workers Observability
  console.log(
    JSON.stringify({
      event: 'bug_report',
      id: reportId,
      createdAt,
      game,
      locale,
      description,
      email: email || undefined,
      pageUrl: pageUrl || undefined,
      viewport: viewport || undefined,
      userAgent: userAgent || undefined,
    }),
  );

  let stored: 'd1' | 'logs' = 'logs';

  if (env.DB) {
    try {
      await env.DB.prepare(
        `INSERT INTO bug_reports (id, created_at, game, description, email, locale, page_url, viewport, user_agent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          reportId,
          createdAt,
          game || null,
          description,
          email || null,
          locale || null,
          pageUrl || null,
          viewport || null,
          userAgent || null,
        )
        .run();
      stored = 'd1';
    } catch (err) {
      console.error(
        JSON.stringify({
          event: 'bug_report_d1_insert_failed',
          id: reportId,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    }
  }

  if (env.DISCORD_WEBHOOK_URL) {
    try {
      const lines = [
        `**[Flagsle Feedback]** ${game || 'Unknown'}`,
        description,
        email ? `**Email:** ${email}` : null,
        viewport || locale ? `**Meta:** ${[locale, viewport, pageUrl].filter(Boolean).join(' · ')}` : null,
      ].filter(Boolean);

      await fetch(env.DISCORD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: lines.join('\n').slice(0, 1900) }),
      });
    } catch (err) {
      console.error(
        JSON.stringify({
          event: 'bug_report_discord_failed',
          id: reportId,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    }
  }

  if (env.SLACK_WEBHOOK_URL) {
    try {
      const fields: Array<{ type: 'mrkdwn'; text: string }> = [
        { type: 'mrkdwn', text: `*Oyun:*\n${escapeSlackMrkdwn(game || 'Unknown')}` },
      ];
      if (locale) {
        fields.push({ type: 'mrkdwn', text: `*Dil:*\n${escapeSlackMrkdwn(locale)}` });
      }
      if (email) {
        fields.push({ type: 'mrkdwn', text: `*E-posta:*\n${escapeSlackMrkdwn(email)}` });
      }

      const metaParts = [
        `ID: \`${reportId}\``,
        viewport ? escapeSlackMrkdwn(viewport) : null,
        pageUrl ? escapeSlackMrkdwn(pageUrl) : null,
      ].filter(Boolean);

      const fallbackText = `[Flagsle Feedback] ${game || 'Unknown'}: ${description}`.slice(0, 300);

      const slackRes = await fetch(env.SLACK_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: fallbackText,
          blocks: [
            {
              type: 'header',
              text: {
                type: 'plain_text',
                text: 'Flagsle Feedback',
              },
            },
            {
              type: 'section',
              fields,
            },
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: `*Mesaj:*\n${escapeSlackMrkdwn(description)}`,
              },
            },
            {
              type: 'context',
              elements: [
                {
                  type: 'mrkdwn',
                  text: metaParts.join(' · ').slice(0, 2900),
                },
              ],
            },
          ],
        }),
      });

      if (!slackRes.ok) {
        const bodyText = await slackRes.text().catch(() => '');
        console.error(
          JSON.stringify({
            event: 'bug_report_slack_failed',
            id: reportId,
            status: slackRes.status,
            body: bodyText.slice(0, 500),
          }),
        );
      }
    } catch (err) {
      console.error(
        JSON.stringify({
          event: 'bug_report_slack_failed',
          id: reportId,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    }
  }

  return jsonResponse({ ok: true, id: reportId, stored }, 201);
}

function getVapidConfig(env: Env): VapidConfig | null {
  const publicKey = env.VAPID_PUBLIC_KEY?.trim();
  const privateKey = env.VAPID_PRIVATE_KEY?.trim();
  if (!publicKey || !privateKey) return null;
  return {
    publicKey,
    privateKey,
    subject: env.VAPID_SUBJECT?.trim() || 'mailto:contact@flagsle.kybele.dev',
  };
}

function isValidPushEndpoint(endpoint: string): boolean {
  if (!endpoint || endpoint.length > 2000) return false;
  try {
    const parsed = new URL(endpoint);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidBase64UrlLength(value: string, expectedBytes: number): boolean {
  if (!value || value.length > 200) return false;
  try {
    return base64UrlDecode(value).length === expectedBytes;
  } catch {
    return false;
  }
}

function handlePushConfig(env: Env): Response {
  const publicKey = env.VAPID_PUBLIC_KEY?.trim() || null;
  const enabled = Boolean(publicKey && env.VAPID_PRIVATE_KEY?.trim() && env.DB);
  return jsonResponse(
    {
      enabled,
      publicKey: enabled ? publicKey : null,
    },
    200,
    { 'Cache-Control': 'public, max-age=300' },
  );
}

async function handlePushSubscribe(request: Request, env: Env): Promise<Response> {
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Push storage is not configured' }, 503);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON body' }, 400);
  }

  const sub =
    body.subscription && typeof body.subscription === 'object'
      ? (body.subscription as Record<string, unknown>)
      : body;

  const endpoint = typeof sub.endpoint === 'string' ? sub.endpoint.trim() : '';
  const keys =
    sub.keys && typeof sub.keys === 'object' ? (sub.keys as Record<string, unknown>) : {};
  const p256dh = typeof keys.p256dh === 'string' ? keys.p256dh.trim() : '';
  const auth = typeof keys.auth === 'string' ? keys.auth.trim() : '';

  if (!isValidPushEndpoint(endpoint)) {
    return jsonResponse({ ok: false, error: 'Invalid push endpoint' }, 400);
  }
  if (!isValidBase64UrlLength(p256dh, 65) || !isValidBase64UrlLength(auth, 16)) {
    return jsonResponse({ ok: false, error: 'Invalid push subscription keys' }, 400);
  }

  const rawTimeZone = typeof body.timezone === 'string' ? body.timezone.trim() : 'UTC';
  const timezone = isValidTimeZone(rawTimeZone) ? rawTimeZone : 'UTC';
  const locale = normalizePushLocale(body.locale);

  const now = new Date();
  const nowIso = now.toISOString();
  const initialNotified = initialLastNotifiedDate(now, timezone);

  try {
    await env.DB.prepare(
      `INSERT INTO push_subscriptions (endpoint, p256dh, auth, timezone, locale, last_notified_date, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(endpoint) DO UPDATE SET
         p256dh = excluded.p256dh,
         auth = excluded.auth,
         timezone = excluded.timezone,
         locale = excluded.locale,
         updated_at = excluded.updated_at`,
    )
      .bind(endpoint, p256dh, auth, timezone, locale, initialNotified, nowIso, nowIso)
      .run();

    return jsonResponse({ ok: true, timezone, locale }, 200);
  } catch (err) {
    console.error(
      JSON.stringify({
        event: 'push_subscribe_failed',
        error: err instanceof Error ? err.message : String(err),
      }),
    );
    return jsonResponse({ ok: false, error: 'Failed to save subscription' }, 500);
  }
}

async function handlePushUnsubscribe(request: Request, env: Env): Promise<Response> {
  if (!env.DB) {
    return jsonResponse({ ok: true }, 200);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON body' }, 400);
  }

  const endpoint = typeof body.endpoint === 'string' ? body.endpoint.trim() : '';
  if (!endpoint) {
    return jsonResponse({ ok: false, error: 'Missing endpoint' }, 400);
  }

  try {
    await env.DB.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?').bind(endpoint).run();
    return jsonResponse({ ok: true }, 200);
  } catch (err) {
    console.error(
      JSON.stringify({
        event: 'push_unsubscribe_failed',
        error: err instanceof Error ? err.message : String(err),
      }),
    );
    return jsonResponse({ ok: false, error: 'Failed to remove subscription' }, 500);
  }
}

async function dispatchDueDailyNotifications(env: Env, now: Date): Promise<void> {
  const vapid = getVapidConfig(env);
  if (!env.DB || !vapid) {
    console.log(
      JSON.stringify({
        event: 'push_cron_skipped',
        reason: !env.DB ? 'missing_db' : 'missing_vapid',
      }),
    );
    return;
  }

  const { results } = await env.DB.prepare(
    'SELECT endpoint, p256dh, auth, timezone, locale, last_notified_date FROM push_subscriptions',
  ).all<PushSubscriptionRow>();

  const dueRows: Array<{ row: PushSubscriptionRow; localDateKey: string }> = [];
  for (const row of results) {
    const check = shouldNotifyAtNoon(now, row.timezone, row.last_notified_date);
    if (check.due) {
      dueRows.push({ row, localDateKey: check.localDateKey });
    }
  }

  let sent = 0;
  let removed = 0;
  let failed = 0;

  const BATCH_SIZE = 10;
  for (let i = 0; i < dueRows.length; i += BATCH_SIZE) {
    const batch = dueRows.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(async ({ row, localDateKey }) => {
        try {
          const payload = buildDailyNotificationPayload(
            normalizePushLocale(row.locale),
            localDateKey,
          );
          const result = await sendWebPush(
            { endpoint: row.endpoint, p256dh: row.p256dh, auth: row.auth },
            payload,
            vapid,
          );

          if (result.ok) {
            sent += 1;
            await env.DB!.prepare(
              'UPDATE push_subscriptions SET last_notified_date = ?, updated_at = ? WHERE endpoint = ?',
            )
              .bind(localDateKey, now.toISOString(), row.endpoint)
              .run();
          } else if (result.expired) {
            removed += 1;
            await env.DB!.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?')
              .bind(row.endpoint)
              .run();
          } else {
            failed += 1;
            console.error(
              JSON.stringify({
                event: 'push_send_failed',
                status: result.status,
                error: result.error,
              }),
            );
          }
        } catch (err) {
          failed += 1;
          console.error(
            JSON.stringify({
              event: 'push_send_exception',
              error: err instanceof Error ? err.message : String(err),
            }),
          );
        }
      }),
    );
  }

  console.log(
    JSON.stringify({
      event: 'push_cron_completed',
      totalSubscriptions: results.length,
      dueCount: dueRows.length,
      sent,
      removed,
      failed,
    }),
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/daily') {
      if (request.method !== 'GET') {
        return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
      }
      return handleGetDaily(request, env);
    }

    if (url.pathname === '/api/bug-report') {
      if (request.method !== 'POST') {
        return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
      }
      return handleBugReport(request, env);
    }

    if (url.pathname === '/api/push/config') {
      if (request.method !== 'GET') {
        return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
      }
      return handlePushConfig(env);
    }

    if (url.pathname === '/api/push/subscribe') {
      if (request.method !== 'POST') {
        return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
      }
      return handlePushSubscribe(request, env);
    }

    if (url.pathname === '/api/push/unsubscribe') {
      if (request.method !== 'POST') {
        return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
      }
      return handlePushUnsubscribe(request, env);
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ ok: false, error: 'Not Found' }, 404);
    }

    return env.ASSETS.fetch(request);
  },

  async scheduled(
    controller: ScheduledControllerLike,
    env: Env,
    ctx: ExecutionContextLike,
  ): Promise<void> {
    const now = new Date(controller.scheduledTime || Date.now());
    ctx.waitUntil(dispatchDueDailyNotifications(env, now));
  },
};

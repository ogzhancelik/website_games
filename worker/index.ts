import { clampRequestedDailyDate, computeDailyPuzzles } from '../src/core/daily';

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ success: boolean }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS: AssetsBinding;
  DB?: D1Database;
  DISCORD_WEBHOOK_URL?: string;
  SLACK_WEBHOOK_URL?: string;
}

interface DailyOverrideRow {
  wordle_code: string | null;
  chain_start_code: string | null;
  chain_target_code: string | null;
  country_wordle_code: string | null;
}

const VALID_CATEGORIES = new Set(['general', 'data', 'gameplay', 'ui', 'other']);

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

  const rawCategory = typeof payload.category === 'string' ? payload.category.trim() : '';
  const category = rawCategory && VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'general';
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
      category,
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
        `INSERT INTO bug_reports (id, created_at, category, game, description, email, locale, page_url, viewport, user_agent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          reportId,
          createdAt,
          category,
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
        `**[Flagsle Bug]** \`${category.toUpperCase()}\` — ${game || 'Unknown'}`,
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
        { type: 'mrkdwn', text: `*Kategori:*\n\`${escapeSlackMrkdwn(category.toUpperCase())}\`` },
        { type: 'mrkdwn', text: `*Oyun:*\n${escapeSlackMrkdwn(game || 'Unknown')}` },
      ];
      if (email) {
        fields.push({ type: 'mrkdwn', text: `*E-posta:*\n${escapeSlackMrkdwn(email)}` });
      }
      if (locale) {
        fields.push({ type: 'mrkdwn', text: `*Dil:*\n${escapeSlackMrkdwn(locale)}` });
      }

      const metaParts = [
        `ID: \`${reportId}\``,
        viewport ? escapeSlackMrkdwn(viewport) : null,
        pageUrl ? escapeSlackMrkdwn(pageUrl) : null,
      ].filter(Boolean);

      const fallbackText = `[Flagsle Feedback] ${category.toUpperCase()} — ${game || 'Unknown'}: ${description}`.slice(
        0,
        300,
      );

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
                text: `Flagsle Feedback — ${category.toUpperCase()}`.slice(0, 150),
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

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ ok: false, error: 'Not Found' }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};

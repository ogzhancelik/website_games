export type SupportedPushLocale = 'tr' | 'en' | 'es';

export const TARGET_NOTIFICATION_HOUR = 12;

export interface LocalDateTimeParts {
  dateKey: string; // YYYY-MM-DD in subscriber's local timezone
  hour: number; // 0..23
  minute: number; // 0..59
}

export function normalizePushLocale(raw: unknown): SupportedPushLocale {
  if (typeof raw !== 'string') return 'tr';
  const lower = raw.trim().toLowerCase();
  if (lower.startsWith('en')) return 'en';
  if (lower.startsWith('es')) return 'es';
  return 'tr';
}

export function isValidTimeZone(timeZone: string): boolean {
  if (!timeZone || timeZone.length > 64) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone }).format(new Date(0));
    return true;
  } catch {
    return false;
  }
}

export function getLocalDateTimeParts(now: Date, timeZone: string): LocalDateTimeParts {
  const safeZone = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: safeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(now);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '00';

  const year = pick('year');
  const month = pick('month');
  const day = pick('day');
  const rawHour = Number.parseInt(pick('hour'), 10);
  const hour = Number.isNaN(rawHour) ? 0 : rawHour % 24;
  const rawMinute = Number.parseInt(pick('minute'), 10);
  const minute = Number.isNaN(rawMinute) ? 0 : rawMinute;

  return {
    dateKey: `${year}-${month}-${day}`,
    hour,
    minute,
  };
}

/**
 * Returns true when the subscriber's local clock is in the 12:00-12:59 window
 * and they have not yet received today's notification.
 */
export function shouldNotifyAtNoon(
  now: Date,
  timeZone: string,
  lastNotifiedDate: string | null | undefined,
): { due: boolean; localDateKey: string } {
  const local = getLocalDateTimeParts(now, timeZone);
  const due =
    local.hour === TARGET_NOTIFICATION_HOUR && lastNotifiedDate !== local.dateKey;
  return { due, localDateKey: local.dateKey };
}

/**
 * When a user subscribes at or after 12:00 local time, mark today as already notified
 * so they don't immediately get a reminder on the next cron tick; their first reminder
 * will arrive tomorrow at 12:00 local time.
 */
export function initialLastNotifiedDate(now: Date, timeZone: string): string | null {
  const local = getLocalDateTimeParts(now, timeZone);
  return local.hour >= TARGET_NOTIFICATION_HOUR ? local.dateKey : null;
}

export function buildDailyNotificationPayload(
  locale: SupportedPushLocale,
  localDateKey: string,
): { title: string; body: string; url: string; tag: string } {
  if (locale === 'en') {
    return {
      title: 'New Flagsle is here!',
      body: "Today's Flag, Flag Chain, and Country puzzles are ready to play.",
      url: '/',
      tag: `flagsle-daily-${localDateKey}`,
    };
  }

  if (locale === 'es') {
    return {
      title: '¡Nuevo Flagsle disponible!',
      body: 'Los retos diarios de Banderas, Cadena y País ya están listos.',
      url: '/',
      tag: `flagsle-daily-${localDateKey}`,
    };
  }

  return {
    title: 'Yeni Flagsle geldi!',
    body: 'Bugünün Bayrak, Bayrak Zinciri ve Ülke bulmacaları seni bekliyor.',
    url: '/',
    tag: `flagsle-daily-${localDateKey}`,
  };
}

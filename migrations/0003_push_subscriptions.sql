-- Push notification subscriptions for daily 12:00 local time reminders
-- Apply locally: npx wrangler d1 migrations apply flagsle-db --local
-- Apply remote:  npx wrangler d1 migrations apply flagsle-db --remote

CREATE TABLE IF NOT EXISTS push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  timezone TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'tr',
  last_notified_date TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_last_notified
  ON push_subscriptions (last_notified_date);

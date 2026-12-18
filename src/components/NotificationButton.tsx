import { AlertCircle, Bell, BellOff, BellRing, Check, Loader2, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  getBrowserTimeZone,
  getNotificationStatus,
  subscribeToDailyPush,
  syncPushSubscriptionMeta,
  unsubscribeFromDailyPush,
  type NotificationStatus,
} from '../core/notifications';
import { useI18n } from '../i18n';

interface NotificationButtonProps {
  variant?: 'icon' | 'drawer';
  onAfterAction?: () => void;
}

export function NotificationButton({
  variant = 'icon',
  onAfterAction,
}: NotificationButtonProps) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<NotificationStatus>('loading');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    void getNotificationStatus().then((next) => {
      if (active) setStatus(next);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (status === 'subscribed') {
      void syncPushSubscriptionMeta(locale);
    }
  }, [locale, status]);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleToggle = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const next =
        status === 'subscribed'
          ? await unsubscribeFromDailyPush()
          : await subscribeToDailyPush(locale);
      setStatus(next);
      if (next === 'subscribed' || next === 'unsubscribed') {
        onAfterAction?.();
      }
    } catch {
      setError(t('notifications.errorGeneric'));
    } finally {
      setBusy(false);
    }
  };

  if (status === 'unsupported' || status === 'unconfigured') {
    return null;
  }

  const isSubscribed = status === 'subscribed';
  const timeZone = getBrowserTimeZone();

  if (variant === 'drawer') {
    return (
      <div className="rounded-xl bg-[#fffdf9] border border-[#dfd5c2] p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2 min-w-0">
            {isSubscribed ? (
              <BellRing className="w-4 h-4 text-[#2d7a4d] shrink-0 mt-0.5" />
            ) : (
              <Bell className="w-4 h-4 text-[#6b6359] shrink-0 mt-0.5" />
            )}
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#22201d]">
                {t('notifications.title')}
              </div>
              <p className="text-xs text-[#6b6359] leading-snug mt-0.5">
                {t('notifications.subtitle')}
              </p>
            </div>
          </div>
        </div>

        {status === 'ios-install-required' ? (
          <div className="flex items-start gap-2 rounded-lg bg-[#f6f1e7] border border-[#dfd5c2] px-2.5 py-2 text-xs text-[#4f4940]">
            <Smartphone className="w-4 h-4 shrink-0 mt-0.5 text-[#6b6359]" />
            <span>{t('notifications.iosHint')}</span>
          </div>
        ) : status === 'denied' ? (
          <div className="flex items-start gap-2 rounded-lg bg-[#fbeae5] border border-[#e3b5a8] px-2.5 py-2 text-xs text-[#9e3521]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{t('notifications.deniedHint')}</span>
          </div>
        ) : (
          <button
            type="button"
            disabled={busy || status === 'loading'}
            onClick={() => void handleToggle()}
            className={`w-full px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
              isSubscribed
                ? 'bg-[#ede5d5] hover:bg-[#e2d7c2] text-[#22201d]'
                : 'bg-[#22201d] hover:bg-[#383530] text-[#fffdf9]'
            }`}
          >
            {busy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isSubscribed ? (
              <BellOff className="w-3.5 h-3.5" />
            ) : (
              <BellRing className="w-3.5 h-3.5" />
            )}
            <span>
              {isSubscribed ? t('notifications.disable') : t('notifications.enable')}
            </span>
          </button>
        )}

        {error && (
          <p className="text-xs text-[#9e3521] flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen((prev) => !prev);
        }}
        aria-label={t('notifications.ariaLabel')}
        aria-expanded={open}
        title={t('notifications.title')}
        className={`relative p-2 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
          isSubscribed
            ? 'bg-[#e6f3eb] hover:bg-[#d7ecdF] border-[#b7dcc5] text-[#2d7a4d]'
            : 'bg-[#fffdf9] hover:bg-[#ede5d5] border-[#dfd5c2] text-[#6b6359] hover:text-[#22201d]'
        }`}
      >
        {isSubscribed ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
        {isSubscribed && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#2d7a4d]"
          />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t('notifications.title')}
          className="absolute right-0 mt-1.5 w-72 bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl shadow-xl p-4 z-50 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                isSubscribed
                  ? 'bg-[#e6f3eb] text-[#2d7a4d]'
                  : 'bg-[#ede5d5] text-[#4f4940]'
              }`}
            >
              {isSubscribed ? (
                <BellRing className="w-4 h-4" />
              ) : (
                <Bell className="w-4 h-4" />
              )}
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="text-sm font-bold text-[#22201d]">
                {t('notifications.title')}
              </div>
              <p className="text-xs text-[#6b6359] leading-relaxed">
                {t('notifications.subtitle')}
              </p>
            </div>
          </div>

          {status === 'ios-install-required' ? (
            <div className="flex items-start gap-2 rounded-xl bg-[#f6f1e7] border border-[#dfd5c2] px-3 py-2.5 text-xs text-[#4f4940] leading-relaxed">
              <Smartphone className="w-4 h-4 shrink-0 mt-0.5 text-[#6b6359]" />
              <span>{t('notifications.iosHint')}</span>
            </div>
          ) : status === 'denied' ? (
            <div className="flex items-start gap-2 rounded-xl bg-[#fbeae5] border border-[#e3b5a8] px-3 py-2.5 text-xs text-[#9e3521] leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{t('notifications.deniedHint')}</span>
            </div>
          ) : (
            <div className="space-y-2">
              {isSubscribed && (
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#2d7a4d] bg-[#e6f3eb] rounded-lg px-2.5 py-1.5">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {t('notifications.activeStatus', { timeZone })}
                  </span>
                </div>
              )}

              <button
                type="button"
                disabled={busy || status === 'loading'}
                onClick={() => void handleToggle()}
                className={`w-full px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
                  isSubscribed
                    ? 'bg-[#f6f1e7] hover:bg-[#ede5d5] border border-[#dfd5c2] text-[#4f4940]'
                    : 'bg-[#22201d] hover:bg-[#383530] text-[#fffdf9]'
                }`}
              >
                {busy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isSubscribed ? (
                  <BellOff className="w-3.5 h-3.5" />
                ) : (
                  <BellRing className="w-3.5 h-3.5" />
                )}
                <span>
                  {isSubscribed ? t('notifications.disable') : t('notifications.enable')}
                </span>
              </button>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-1.5 rounded-xl bg-[#fbeae5] border border-[#e3b5a8] px-3 py-2 text-xs text-[#9e3521]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

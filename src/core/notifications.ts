import type { Locale } from '../i18n';

export type NotificationStatus =
  | 'loading'
  | 'unsupported'
  | 'ios-install-required'
  | 'unconfigured'
  | 'denied'
  | 'unsubscribed'
  | 'subscribed';

interface PushConfigResponse {
  enabled?: boolean;
  publicKey?: string | null;
}

let cachedConfigPromise: Promise<{ enabled: boolean; publicKey: string | null }> | null = null;

function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isAppleMobile = /iPhone|iPad|iPod/i.test(ua);
  const isIpadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return isAppleMobile || isIpadOs;
}

function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    nav.standalone === true ||
    window.matchMedia?.('(display-mode: standalone)').matches === true
  );
}

export function isPushApiSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export function getBrowserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const buffer = new ArrayBuffer(raw.length);
  const output = new Uint8Array(buffer);
  for (let i = 0; i < raw.length; i++) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}

async function fetchPushConfig(): Promise<{ enabled: boolean; publicKey: string | null }> {
  if (!cachedConfigPromise) {
    cachedConfigPromise = fetch('/api/push/config', { headers: { Accept: 'application/json' } })
      .then(async (res) => {
        if (!res.ok) return { enabled: false, publicKey: null };
        const data = (await res.json()) as PushConfigResponse;
        return {
          enabled: Boolean(data.enabled && data.publicKey),
          publicKey: data.publicKey ?? null,
        };
      })
      .catch(() => ({ enabled: false, publicKey: null }));
  }
  return cachedConfigPromise;
}

async function getOrRegisterServiceWorker(): Promise<ServiceWorkerRegistration> {
  const existing = await navigator.serviceWorker.getRegistration('/');
  if (existing) return existing;
  await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  return navigator.serviceWorker.ready;
}

export async function getNotificationStatus(): Promise<NotificationStatus> {
  if (typeof window === 'undefined') return 'unsupported';

  if (isIosDevice() && !isStandalonePwa()) {
    return 'ios-install-required';
  }

  if (!isPushApiSupported()) {
    return 'unsupported';
  }

  if (Notification.permission === 'denied') {
    return 'denied';
  }

  const config = await fetchPushConfig();
  if (!config.enabled || !config.publicKey) {
    return 'unconfigured';
  }

  try {
    const registration = await navigator.serviceWorker.getRegistration('/');
    if (!registration) {
      return 'unsubscribed';
    }
    const existingSub = await registration.pushManager.getSubscription();
    return existingSub ? 'subscribed' : 'unsubscribed';
  } catch {
    return 'unsubscribed';
  }
}

export async function subscribeToDailyPush(locale: Locale): Promise<NotificationStatus> {
  if (isIosDevice() && !isStandalonePwa()) {
    return 'ios-install-required';
  }

  if (!isPushApiSupported()) {
    return 'unsupported';
  }

  const config = await fetchPushConfig();
  if (!config.enabled || !config.publicKey) {
    return 'unconfigured';
  }

  const permission =
    Notification.permission === 'granted'
      ? 'granted'
      : await Notification.requestPermission();

  if (permission === 'denied') {
    return 'denied';
  }
  if (permission !== 'granted') {
    return 'unsubscribed';
  }

  const registration = await getOrRegisterServiceWorker();
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(config.publicKey),
    });
  }

  const response = await fetch('/api/push/subscribe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      subscription: subscription.toJSON(),
      timezone: getBrowserTimeZone(),
      locale,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to register push subscription');
  }

  return 'subscribed';
}

export async function unsubscribeFromDailyPush(): Promise<NotificationStatus> {
  if (!isPushApiSupported()) {
    return 'unsupported';
  }

  const registration = await navigator.serviceWorker.getRegistration('/');
  const subscription = registration ? await registration.pushManager.getSubscription() : null;

  if (subscription) {
    const endpoint = subscription.endpoint;
    await subscription.unsubscribe().catch(() => false);
    await fetch('/api/push/unsubscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ endpoint }),
    }).catch(() => undefined);
  }

  return Notification.permission === 'denied' ? 'denied' : 'unsubscribed';
}

/**
 * Keeps the server-side locale and timezone fresh whenever an already-subscribed
 * user changes language or travels across timezones.
 */
export async function syncPushSubscriptionMeta(locale: Locale): Promise<void> {
  if (!isPushApiSupported() || Notification.permission !== 'granted') return;
  try {
    const registration = await navigator.serviceWorker.getRegistration('/');
    if (!registration) return;
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) return;

    await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        subscription: subscription.toJSON(),
        timezone: getBrowserTimeZone(),
        locale,
      }),
    });
  } catch {
    // Non-critical background sync
  }
}

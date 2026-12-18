import { describe, expect, it } from 'vitest';
import {
  buildDailyNotificationPayload,
  getLocalDateTimeParts,
  initialLastNotifiedDate,
  isValidTimeZone,
  normalizePushLocale,
  shouldNotifyAtNoon,
} from '../worker/pushSchedule';
import {
  base64UrlDecode,
  base64UrlEncode,
  createVapidJwt,
  encryptWebPushPayload,
} from '../worker/webPush';

describe('pushSchedule', () => {
  it('detects 12:00 local window across standard and half-hour timezones', () => {
    // 2026-12-18 09:05 UTC -> 12:05 Europe/Istanbul (UTC+3)
    const istanbulNoon = new Date('2026-12-18T09:05:00Z');
    expect(shouldNotifyAtNoon(istanbulNoon, 'Europe/Istanbul', null)).toEqual({
      due: true,
      localDateKey: '2026-12-18',
    });
    expect(shouldNotifyAtNoon(istanbulNoon, 'Europe/Istanbul', '2026-12-18')).toEqual({
      due: false,
      localDateKey: '2026-12-18',
    });
    expect(shouldNotifyAtNoon(istanbulNoon, 'Europe/Istanbul', '2026-12-17')).toEqual({
      due: true,
      localDateKey: '2026-12-18',
    });

    // 2026-12-18 06:30 UTC -> 12:00 Asia/Kolkata (UTC+5:30)
    const kolkataNoon = new Date('2026-12-18T06:30:00Z');
    expect(shouldNotifyAtNoon(kolkataNoon, 'Asia/Kolkata', null)).toEqual({
      due: true,
      localDateKey: '2026-12-18',
    });

    // Same instant in America/New_York is 01:30 -> not due
    expect(shouldNotifyAtNoon(kolkataNoon, 'America/New_York', null).due).toBe(false);
  });

  it('prevents same-day notification when subscribing at or after 12:00 local time', () => {
    // 08:59 UTC -> 11:59 Istanbul -> should still notify at 12:00 today
    expect(initialLastNotifiedDate(new Date('2026-12-18T08:59:00Z'), 'Europe/Istanbul')).toBeNull();
    // 09:00 UTC -> 12:00 Istanbul -> wait until tomorrow
    expect(initialLastNotifiedDate(new Date('2026-12-18T09:00:00Z'), 'Europe/Istanbul')).toBe(
      '2026-12-18',
    );
  });

  it('falls back to UTC on invalid timezone', () => {
    expect(isValidTimeZone('Europe/Istanbul')).toBe(true);
    expect(isValidTimeZone('Invalid/Zone')).toBe(false);
    const parts = getLocalDateTimeParts(new Date('2026-12-18T12:15:00Z'), 'Invalid/Zone');
    expect(parts).toEqual({ dateKey: '2026-12-18', hour: 12, minute: 15 });
  });

  it('builds localized daily notification payloads', () => {
    expect(normalizePushLocale('en-US')).toBe('en');
    expect(normalizePushLocale('es-ES')).toBe('es');
    expect(normalizePushLocale('tr-TR')).toBe('tr');

    const tr = buildDailyNotificationPayload('tr', '2026-12-18');
    const en = buildDailyNotificationPayload('en', '2026-12-18');
    const es = buildDailyNotificationPayload('es', '2026-12-18');

    expect(tr.tag).toBe('flagsle-daily-2026-12-18');
    expect(tr.title).toContain('Flagsle');
    expect(en.title).toContain('Flagsle');
    expect(es.title).toContain('Flagsle');
  });
});

describe('webPush crypto', () => {
  it('signs a valid ES256 VAPID JWT verifiable with the public key', async () => {
    const keyPair = (await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['sign', 'verify'],
    )) as CryptoKeyPair;

    const rawPublic = new Uint8Array(await crypto.subtle.exportKey('raw', keyPair.publicKey));
    const jwkPrivate = (await crypto.subtle.exportKey('jwk', keyPair.privateKey)) as { d: string };

    const jwt = await createVapidJwt(
      'https://fcm.googleapis.com/fcm/send/example-token',
      {
        publicKey: base64UrlEncode(rawPublic),
        privateKey: jwkPrivate.d,
        subject: 'mailto:contact@flagsle.kybele.dev',
      },
      1_700_000_000,
    );

    const [headerB64, payloadB64, sigB64] = jwt.split('.');
    expect(headerB64).toBeTruthy();
    expect(payloadB64).toBeTruthy();
    expect(sigB64).toBeTruthy();

    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(payloadB64))) as {
      aud: string;
      exp: number;
      sub: string;
    };
    expect(payload.aud).toBe('https://fcm.googleapis.com');
    expect(payload.exp).toBe(1_700_000_000 + 12 * 3600);
    expect(payload.sub).toBe('mailto:contact@flagsle.kybele.dev');

    const sigBytes = base64UrlDecode(sigB64);
    expect(sigBytes.length).toBe(64);

    const verified = await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      keyPair.publicKey,
      sigBytes.buffer as ArrayBuffer,
      new TextEncoder().encode(`${headerB64}.${payloadB64}`),
    );
    expect(verified).toBe(true);
  });

  it('encrypts a payload in RFC 8291 aes128gcm format', async () => {
    const uaKeyPair = (await crypto.subtle.generateKey(
      { name: 'ECDH', namedCurve: 'P-256' },
      true,
      ['deriveBits'],
    )) as CryptoKeyPair;

    const uaPublicRaw = new Uint8Array(await crypto.subtle.exportKey('raw', uaKeyPair.publicKey));
    const authSecret = new Uint8Array(16);
    crypto.getRandomValues(authSecret);

    const encrypted = await encryptWebPushPayload(
      JSON.stringify({ title: 'Flagsle', body: 'Test' }),
      base64UrlEncode(uaPublicRaw),
      base64UrlEncode(authSecret),
    );

    // Header is 16 (salt) + 4 (rs=4096) + 1 (idlen=65) + 65 (keyid) = 86 bytes, plus ciphertext + 16-byte GCM tag
    expect(encrypted.length).toBeGreaterThan(86 + 16);
    const view = new DataView(encrypted.buffer, encrypted.byteOffset, encrypted.byteLength);
    expect(view.getUint32(16, false)).toBe(4096);
    expect(encrypted[20]).toBe(65);
    expect(encrypted[21]).toBe(0x04);
  });
});

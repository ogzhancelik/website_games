import { base64UrlEncode } from '../worker/webPush';

async function main() {
  const keyPair = (await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify'],
  )) as CryptoKeyPair;

  const rawPublic = new Uint8Array(await crypto.subtle.exportKey('raw', keyPair.publicKey));
  const jwkPrivate = (await crypto.subtle.exportKey('jwk', keyPair.privateKey)) as {
    d?: string;
  };

  if (!jwkPrivate.d) {
    throw new Error('Failed to export private key');
  }

  const publicKey = base64UrlEncode(rawPublic);
  const privateKey = jwkPrivate.d;

  console.log('Generated VAPID key pair (P-256):\n');
  console.log(`VAPID_PUBLIC_KEY=${publicKey}`);
  console.log(`VAPID_PRIVATE_KEY=${privateKey}`);
  console.log('VAPID_SUBJECT=mailto:contact@flagsle.kybele.dev\n');
  console.log('To configure Cloudflare Workers secrets:');
  console.log('  npx wrangler secret put VAPID_PUBLIC_KEY');
  console.log('  npx wrangler secret put VAPID_PRIVATE_KEY');
  console.log('  npx wrangler secret put VAPID_SUBJECT');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

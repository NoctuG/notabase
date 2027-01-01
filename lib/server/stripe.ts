import Stripe from 'stripe';

const isCloudflareWorker =
  typeof navigator !== 'undefined' &&
  navigator.userAgent === 'Cloudflare-Workers';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? '', {
  apiVersion: '2026-12-16.endive',
  // Workers cannot use Node's http sockets, so Stripe must talk over fetch.
  ...(isCloudflareWorker ? { httpClient: Stripe.createFetchHttpClient() } : {}),
});

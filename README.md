# The Tasty Corner

Ordering website for The Tasty Corner in Clonmel, built with React, Vite, and Tailwind CSS. Customers can browse the menu, customize items, and place delivery or collection orders.

## Getting started

Install dependencies and start the Vite development server:

```sh
npm install
npm run dev
```

## Checks

```sh
npm run lint
npm run build
```

## API configuration

The `api/` directory contains serverless endpoints for address lookup, delivery distance, and order submission. These endpoints require server-side environment variables:

- `GOOGLE_API_KEY`
- `DATA8_KEY`
- `POS_API_URL`
- `POS_API_TOKEN`

Set these variables in the deployment environment; do not expose secret values in client-side code. The API endpoints are intended to run in a serverless deployment environment.

## Card payments (Stripe)

Set up once:

1. Run `supabase/card_payments.sql` in the Supabase SQL Editor.
2. Import `Card_Order.json` into n8n, check the Supabase credential on its three database nodes, and activate it.
3. Add to `.env.local` (and later to Vercel), next to the existing settings:

```
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
N8N_CARD_ORDER_URL=https://<your-n8n>/webhook/card-order
```

Run locally, in two terminals (`npm run dev` alone does not run `api/`):

```
vercel dev
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Use the `whsec_` value printed by `stripe listen` for local testing.

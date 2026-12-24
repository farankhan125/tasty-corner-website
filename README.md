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

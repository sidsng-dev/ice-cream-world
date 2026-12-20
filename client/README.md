# Ice Cream World

## Local development

Use Node.js 24 or later. From `client/`, install the dependencies and start the
API and Vite in separate terminals:

```sh
npm install
npm run api
npm run dev
```

Vite proxies `/api` requests to `http://127.0.0.1:3001`. Run the API tests with
`npm run test:api` and create the production bundle with `npm run build`.

The SQLite database is stored in the repository's `data/ice-cream.sqlite` by
default. Set `ICE_CREAM_DB` to use another path. The API seeds sample flavors,
promotions, and Kolkata PIN codes for local demos. Delivery cutoff and slots are
also demo configuration; they are not a live courier integration.

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` before starting the API to bootstrap an
administrator account. Payment capture is not configured; checkout creates
pending-payment orders. A payment provider must be integrated before setting
`PAYMENT_WEBHOOK_SECRET` and accepting payment webhooks.

## Stack

- React, TypeScript, Vite, Tailwind CSS
- Node.js HTTP server with SQLite (`node:sqlite`)

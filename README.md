# ATHLENCY

Athlete & club digital services marketplace. See `docs/ARCHITECTURE.md` for stack, schema and routes.

## Run
```
npm install
npx prisma db push
npx tsx prisma/seed.ts     # re-running resets all data
npm run dev
```
Open http://localhost:3000 (auto-redirects to /tr, /en or /ar).

## Demo accounts (seed)
| Role | Email | Password |
|---|---|---|
| Admin (/admin) | admin@athlency.test | Admin123! |
| Individual | customer@athlency.test | Customer123! |
| Corporate (approved) | corp@athlency.test | Corp12345! |
| Corporate (pending) | pending@athlency.test | Corp12345! |

Promo codes: `WELCOME10` (10%), `SAVE250` (₺250 / $10).

## Market testing
Market comes from the CDN geo header (`x-vercel-ip-country` / `cf-ipcountry`); users cannot switch it.
In development only, append `?__market=TR` or `?__market=GLOBAL` to any URL.

## Payments
`src/lib/gateways` holds PayTR (TRY) and Stripe (USD) adapters. Without credentials they run a mock hosted page at `/{locale}/pay/{order}`.
To go live: set `PAYTR_MERCHANT_ID/KEY/SALT` or `STRIPE_SECRET_KEY`, implement the provider call in `createCheckout`, and add webhook handlers that call `markPaid()`.

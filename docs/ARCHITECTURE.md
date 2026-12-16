# ATHLENCY — Architecture

## Stack
| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router, RSC, Server Actions) + TypeScript | SEO-friendly SSR, one codebase for storefront + admin + API |
| Styling | Tailwind CSS 4, logical properties (`ms-*`, `ps-*`, `text-start`) | RTL for Arabic comes free via `dir="rtl"` |
| DB / ORM | Prisma 6. SQLite in dev, switch `provider` to `postgresql` for prod | Zero-setup local run, no schema changes to go to Postgres |
| Auth | Email+password (bcryptjs), signed JWT cookie (jose), roles | No external service needed; `VENDOR` role reserved for Phase 2 |
| i18n | `/[locale]/…` URL prefix (`tr`/`en`/`ar`), in-repo dictionaries, i18n JSON columns for content | SEO-friendly URLs, hreflang, no runtime dependency |
| Market | `proxy.ts` reads geo header (`x-vercel-ip-country`, `cf-ipcountry`) → `market` cookie (`TR` / `GLOBAL`). No user switch. | Currency & gateway are derived, never chosen |
| Payments | `PaymentGateway` interface; `PayTRGateway` (TRY), `StripeGateway` (USD); both run a built-in mock flow unless real keys are set | Swap mock → live without touching checkout |

## Market rules
- `TR` → TRY, PayTR. `GLOBAL` (incl. Arab countries) → USD, Stripe.
- A variant is purchasable in a market only if `market` is `BOTH` or matches, and the matching price column is set.

## Data model (Prisma)
- **User** (role `CUSTOMER|CORPORATE|ADMIN|VENDOR`, `corpStatus`) 1—1 **CorporateProfile**
- **Vendor** (athlete/club; `audience` B2C/B2B/BOTH; `rankScore`; `featured`; nullable `ownerUserId` for Phase 2) M—N **Sport** via **VendorSport**
- **ServiceVariant** (belongs to Vendor; `category` ∈ 5 categories; `pricingModel` FIXED/DEPOSIT/SPECIAL; `priceTRY`, `priceUSD`, `depositPct`, `market`, `audience`, turnaround, preferred-date, cost-included, athlete-confirm, contract terms)
- **SpecialRequest** → Vendor + Variant (+ optional User); admin quotes it → creates **Order** (`requestId`)
- **Order** = exactly 1 Vendor + 1 Variant. Holds currency, gateway, `fullPrice`, `discount`, `total`, `dueNow`, `balanceDue`, `balancePaid`, billing snapshot, consent, status.
  - 1—N **Payment**, 1—N **OrderEvent** (status timeline)
- **PromoCode**, **Banner**, **CmsPage**, **Subscriber**, **Setting**

### Order status flow
`AWAITING_PAYMENT → PAYMENT_RECEIVED → PENDING_APPROVAL → SENT_TO_ATHLETE → ATHLETE_APPROVED → (estimated delivery) → DELIVERED`, with `CANCELLED` / `REFUNDED` from any state. Deposit orders carry `balanceDue` until an admin confirms the EFT.

## Visibility rules (`lib/visibility.ts`)
| Audience tag | Anonymous / B2C | Approved corporate |
|---|---|---|
| B2C | visible, buyable | visible, buyable |
| BOTH | visible, buyable by B2C; B2B visible | visible, buyable |
| B2B | **hidden everywhere** (404 on direct URL) | visible, buyable, listed on `/b2b` |

Effective audience of a variant = the stricter of vendor + variant tags.

## Routes
Storefront (all under `/{tr|en|ar}`):
`/` · `/athletes` (search, filters, sort) · `/b2b` (approved corporate only) · `/athlete/[vendor]` (PDP) · `/athlete/[vendor]/[variant]` (variant deep link) · `/checkout/[vendor]/[variant]` · `/request/[vendor]/[variant]` · `/order/[number]` (confirmation) · `/pay/[number]` (mock gateway) · `/track` · `/account` · `/login` · `/register` · `/register/corporate` · `/forgot` · `/reset/[token]` · `/page/[slug]` (CMS)

Admin (`/admin`, role `ADMIN`): dashboard · athletes · services · B2B approvals · special requests (quote → manual order) · orders (status, ETA, EFT) · promos · banners · CMS pages · subscribers.

API: `POST /api/newsletter`. Payment webhooks (`/api/webhooks/paytr`, `/api/webhooks/stripe`) are not built yet; the mock flow calls `markPaid()` directly.

## Phase 2 hooks
Vendor ↔ User link, `VENDOR` role, server-action layer separate from UI (reusable as REST/mobile API), `OrderEvent` log for analytics, `salesCount` for BI, auctions can be a new pricing model value.

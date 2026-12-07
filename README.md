# SipCircle

Jaipur-first multi-café coffee membership platform. One membership, many independent cafés, one backend, one database, and one identity system.

## What is working now

| Area | Status |
| --- | --- |
| `apps/web` | Marketing and discovery site plus customer account: OTP sign-in, mock checkout, credits/wallet, QR redemption, payments and history, café → account deep links and notification bell; sitemap/robots and OG image |
| `apps/api` | NestJS API with Prisma/Postgres, OTP + password auth, plans, mock payments, QR redemption, partner/admin endpoints, Swagger |
| `apps/dashboard` | Scaffold only — intentionally not linked from the web site yet |
| `apps/mobile` | Scaffold only — paused |

The web site reads plans and cafés from the API. Waitlist, contact and café application forms write to the API. All café/review content in the seed data is **fictional demo content** and is labelled as preview on the site. No real café partnerships, ratings or testimonials are claimed.

Café detail pages include a “Use a credit here” action that opens `/account?cafe=<slug>` and preselects that café and an eligible drink after sign-in. Signed-in members also get a header notification bell backed by the existing notifications API.

## Local setup

Use Node 22. The system Node 18 is too old for Next 15 and Expo 54.

```bash
export PATH=/home/hitesh/.local/node22/node_modules/.bin:$PATH
node -v
npm install
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Postgres and Redis are exposed on **5433** and **6380** to avoid collisions with other local projects on this machine.

```bash
npm run db:up
npm run db:migrate -w @sipcircle/api
npm run db:seed -w @sipcircle/api
```

Run the API and web app in separate terminals:

```bash
npm run dev:api   # http://localhost:4000/api/v1, docs at /api/docs
npm run dev:web   # http://localhost:3000
```

For a production-style web check:

```bash
npm run typecheck -w @sipcircle/web
npm run build -w @sipcircle/web
npm run start -w @sipcircle/web
```

If port `3000` is already occupied by another local project, start this app on `3001` instead; the local API CORS configuration already allows that origin:

```bash
npx next start -p 3001
```

If another local tool terminates production Next servers, the dev server works too and uses the same CORS allowance:

```bash
npx next dev -p 3001
```

Demo logins in the seed data:

| Role | Credentials |
| --- | --- |
| Customer | phone `+919876543210`, OTP `123456` |
| Café owner | `owner@sipcircle.in` / `Cafe@123` |
| Café staff | `staff@sipcircle.in` / `Staff@123` |
| Admin | `admin@sipcircle.in` / `Admin@123` |

Local plans are seeded from the database, not hardcoded in the UI: Starter ₹549 / 5 credits, Explorer ₹999 / 10 credits, Coffee Lover ₹1,449 / 16 credits. Money is stored as integer paise throughout.

## Design and content rules

- Warm cream, espresso, caramel and muted orange palette; editorial serif headings; rounded cards; mobile-first.
- Café covers are designed colour tiles with monograms, not stock photography.
- Prices, credits and café terms always come from the API/database.
- Marketing copy must stay honest: pre-launch, preview cafés, no invented partnerships or testimonials.

## Useful routes

- Web: `/`, `/memberships`, `/cafes`, `/cafes/[slug]`, `/account`, `/partner`, `/about`, `/contact`, `/faq`, `/legal/terms`, `/legal/privacy`, `/legal/refunds`
- API health: `GET http://localhost:4000/api/v1/health`
- Swagger: `http://localhost:4000/api/docs`
- Social preview: `http://localhost:3000/opengraph-image`

### Account preview caveats

- Sessions are kept in `localStorage` for this local preview; production should move them to httpOnly cookies.
- OTP is delivered as an on-screen preview code because SMS delivery is not connected.
- Payments use the mock provider, so no real money is charged.
- Coffee credits are only deducted when café staff confirm a scanned QR; the customer side just creates a short-lived single-use intent.

Stale scaffolding from an earlier attempt was removed; the current site has no unused legacy routes.

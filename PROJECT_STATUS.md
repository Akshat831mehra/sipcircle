# SipCircle — Project Status

_Snapshot: 24 Nov 2026. The current active slice is `apps/web`._

## Active: web marketing, discovery and customer account

Completed in `apps/web`:

- Pages: `/`, `/memberships`, `/cafes`, `/cafes/[slug]`, `/account`, `/partner`, `/about`, `/contact`, `/faq`, `/legal/terms`, `/legal/privacy`, `/legal/refunds`
- Metadata: sitemap with seeded café slugs, robots, favicon, OG/Twitter share image
- Components: header, footer, logo, SVG coffee art, café cards, member card, plan cards, FAQ, forms, marquee, reveal animation
- `/account`: OTP sign-in, preview checkout with idempotency key, membership card with credit progress, QR intent with countdown, wallet/transactions/redemptions/payments, auto-renew and cancel controls
- Café detail → account deep link: “Use a credit here” opens `/account?cafe=<slug>`, preselecting the café and an eligible drink after sign-in
- Header notification bell for signed-in members: unread badge, recent notifications panel, mark-all-read, silent API failure handling
- Data: plans, cafés and café details fetched from the API; forms post to `/contact` and `/partner/applications`
- Responsive pass at desktop and mobile widths; no dead partner-login links
- Stale scaffolding removed; no legacy routes or configs remain in `apps/web`

Verified locally:

- `npm run typecheck -w @sipcircle/web` passes
- `npm run build -w @sipcircle/web` succeeds
- All public routes return 200; unknown routes return 404
- Contact and café application smoke tests succeed and were cleaned up
- Browser-driven account checks: sign-in renders, mock checkout activates 5 credits, café/menu selection creates a live short-code QR with countdown; test data cleaned up
- Browser-driven follow-up checks: café CTA navigates to `/account?cafe=courtyard-11`, café/drink preselected, notification badge shows 1 unread, panel lists it, mark-all-read clears badge in both header instances; test notification cleaned up
- Preview currently serves on `http://localhost:3001` via `next dev` while another local project occupies port `3000`; the default port remains `3000` and the API allows both origins locally

## Supporting API

`apps/api` is implemented and used by the web site:

- Auth: phone OTP and password login, JWT access + rotating hashed refresh tokens
- Catalog: cafés, localities, menus, reviews, home payload
- Membership: plans from DB, subscriptions, credits
- Payments: provider adapter with `mock` default and Razorpay HMAC webhook path
- Redemptions: 120-second single-use QR intent + atomic confirmation
- Partner console and admin endpoints, notifications, support, audit logs
- Prisma migrations applied; seed contains 12 fictional Jaipur cafés and demo users
- Swagger at `http://localhost:4000/api/docs`

## Paused / not built in this slice

- `apps/dashboard` café partner console: scaffold only, deliberately not linked from the web site
- `apps/mobile` Expo customer app: scaffold only
- Admin web UI, real payment gateway credentials, production deployment
- Customer mobile app remains paused; the web account now covers the core customer flow for this slice

## Local environment notes

- Use Node 22 (`export PATH=/home/hitesh/.local/node22/node_modules/.bin:$PATH`)
- Docker Compose exposes Postgres on `5433` and Redis on `6380`
- API runs on `4000`; web runs on `3000`
- Copy `.env.example` files before running; all secrets in the repo are development-only

## Content guardrails

Cafés, menus, reviews and member counts in the seed are fictional preview data and are labelled as such. Do not add invented real partnerships, ratings or testimonials to marketing pages. Prices, credits, payouts and commissions come from the database, never hardcoded in the UI.

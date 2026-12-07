# SipCircle — Web Work Plan

_Snapshot: 24 Nov 2026. Current active slice: `apps/web`._

## What is already done

### Public web site

- Built the marketing and discovery site in `apps/web`:
  - `/`
  - `/memberships`
  - `/cafes`
  - `/cafes/[slug]`
  - `/partner`
  - `/about`
  - `/contact`
  - `/faq`
  - `/legal/terms`
  - `/legal/privacy`
  - `/legal/refunds`
- Plans, cafés and café details load from the API. No plans, prices or commissions are hardcoded in the UI.
- Contact, waitlist and café application forms post to the API.
- Added sitemap, robots, favicon, Open Graph and Twitter share images.
- Removed dead partner-login links and stale `apps/web/legacy` scaffolding.
- Kept all café and review content clearly labelled as preview/fictional data.

### Customer account flow

- Added `/account` with:
  - phone OTP sign-in; preview OTP is shown on screen because SMS is not connected
  - plan selection from live API data
  - mock checkout with an idempotency key
  - membership card with credits, validity and progress
  - wallet totals for granted, used, expired and redeemed credits
  - café + eligible-drink selection
  - short-lived single-use QR code with a 4-digit short code and countdown
  - redemption and payment history
  - auto-renew toggle and cancel-at-cycle-end controls
- Header and footer now link to the account page.
- Added `qrcode.react` for scannable QR codes.

### Verification already completed

- `npm run typecheck -w @sipcircle/web` passes.
- `npm run build -w @sipcircle/web` passes.
- All known web routes return `200`; unknown routes return `404`.
- Browser checks passed for sign-in, mock checkout and QR generation.
- Smoke-test users and temporary data were cleaned up.
- Preview runs on `http://localhost:3001` because another project uses port `3000`.

## What was done in this slice

_Status: completed and browser-verified._

### 1. Café → QR deep link

Goal: connect discovery directly to redemption.

- Add a “Use a credit here” action on `/cafes/[slug]`.
- Link it to `/account?cafe=<slug>`.
- On `/account`, read that query value and preselect the café after sign-in.
- Load that café’s eligible drinks and preselect a sensible first eligible drink if available.
- Keep the flow safe: if the user has no active credits, still show the account page with a clear message instead of a broken QR.
- **Done:** `apps/web/app/cafes/[slug]/page.tsx`, `apps/web/app/account/page.tsx` and `apps/web/components/account-console.tsx` now pass and consume the `cafe` query value, preselect the café, load its menu and choose the first eligible drink.

### 2. Notification bell in the header

Goal: surface existing API notifications for signed-in members.

- Add a small bell button in the site header for signed-in users.
- Show an unread-count badge from the notifications API.
- Clicking it opens a compact panel with recent notifications.
- Keep it preview-safe: signed-out users see no bell, and API failures degrade quietly without breaking the site.
- Reuse the existing account session helper rather than inventing a second auth system.
- **Done:** added `apps/web/components/notification-bell.tsx`, wired it into desktop and mobile header views, and added shared session/notification events in `apps/web/lib/account.ts` so sign-in, sign-out, checkout and mark-all-read keep both header instances in sync.

### Verification for this slice

- `npm run typecheck -w @sipcircle/web` passes.
- `npm run build -w @sipcircle/web` passes.
- Browser check: café CTA href is `/account?cafe=courtyard-11`; after sign-in the café select is `courtyard-11`, a drink is preselected and 6 eligible options are available.
- Browser check: unread badge showed `1`, the panel listed the test notification, and “Mark all read” cleared both header badges; API unread count returned `0`.
- Test notification and test OTP rows were removed.

## Later ideas, not in this slice

- OTP resend cooldown in the UI.
- `loading.tsx` and `error.tsx` boundaries for `/account`.
- Checkout trust strip with refund/cancellation links.
- PWA manifest and install prompt.
- Waitlist success-page next actions.
- Proper Playwright e2e coverage for sign-in → checkout → QR.
- Runtime API response validation.
- Controlled dependency upgrades for current `npm audit` advisories.
- Café partner console, admin console, real SMS/Razorpay and deployment.

## Guardrails

- Do not add fake cafés, fake testimonials, fake member counts or invented partnerships.
- Do not hardcode plans, prices, commissions or payouts in the UI.
- Keep integer paise for all money values.
- Keep QR intents short-lived and single-use.
- Keep preview/demo labelling wherever real production data is not connected.

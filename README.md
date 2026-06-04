# IQ Test — Backend Wiring Proof-of-Concept

## Live demo

https://upwork-demo-101-next-js-full-stack.vercel.app


A single, deployable vertical slice of the exact stack an IQ-test app needs:
**Quiz → Stripe Checkout → Supabase → Claude → Resend**, running on Next.js
(App Router) + TypeScript + Tailwind.

## What this demonstrates

- **`/quiz`** — three sample IQ items plus an email field; submitting scores the
  answers and opens a Stripe-style Checkout session.
- **Checkout** — test-mode payment with **Apple Pay / Google Pay** buttons and
  the Stripe `4242 4242 4242 4242` test card. Non-`4242` cards are declined.
- **`/api/webhook`** — verifies the webhook **signature over the raw body**
  (HMAC-SHA256, Stripe-style) before trusting the event, then:
  1. persists the attempt (the Supabase `attempts` row: `score`, `email`,
     `paid`, `stripe_session_id`, `ai_summary`, `created_at`),
  2. generates a personalized **AI summary**, and
  3. sends the result by **email** (Resend stand-in).
- **`/result/[id]`** — shows the score + summary for **paid attempts only**;
  unpaid links are gated behind a payment notice.
- **`/settings`** — **BYOK** (bring your own key) for live AI across
  **Anthropic / OpenAI / Google** via the Vercel AI SDK. The key lives only in
  your browser's `localStorage` and calls go browser → provider directly.

### How the demo stays key-free and safe

To keep the deployed demo runnable with **no server-side credentials**, the
external services are modeled locally and honestly:

- **Supabase** → a process-global in-memory table with the same columns.
- **Stripe** → a local Checkout Session + a real HMAC-signed webhook event
  (the shared `whsec_demo_...` secret is checked in; it is *not* a paid-service
  API key).
- **Resend** → an in-memory outbox you can inspect at
  `/api/emails?attempt=<id>`.
- **Claude** → the webhook writes a deterministic mock summary so the flow works
  with zero keys; the result page offers a **live** BYOK regeneration. No paid
  LLM is ever called from server credentials.

Swapping each stub for the real SDK (`@supabase/supabase-js`, `stripe`,
`resend`) is a localized change in `lib/` and the route handlers.

## Run locally

```bash
pnpm install
pnpm exec playwright install --with-deps chromium   # once, for tests
pnpm dev                                             # http://localhost:3000
```

### Tests

Behavioral Playwright tests cover every acceptance criterion (checkout +
wallets, paid persistence, email dispatch, paid-only result gating, webhook
signature verification, and the BYOK gate + happy path):

```bash
pnpm test
```

## Project layout

```
app/
  page.tsx                 Landing
  quiz/page.tsx            Sample quiz + email
  checkout/[id]/page.tsx   Stripe-style checkout (Apple/Google Pay + 4242)
  result/[id]/page.tsx     Paid-only result + BYOK live regenerate
  settings/page.tsx        BYOK provider / key / model
  api/checkout/route.ts    Create attempt + Checkout session
  api/webhook/route.ts     Verify signature → persist → AI → email
  api/attempt/[id]/route.ts Read attempt (gates result)
  api/emails/route.ts      Inspect the outbound mailbox
lib/                       store, sign, events, quiz, summary, llm, providers
tests/                     One spec per acceptance criterion
```

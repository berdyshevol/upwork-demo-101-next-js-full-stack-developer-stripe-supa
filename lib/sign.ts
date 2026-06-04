// Stripe-style webhook signature verification, faithfully reproduced without
// requiring a live Stripe account. Stripe signs the raw event body with the
// endpoint's webhook secret (HMAC-SHA256); our handler recomputes and compares.
//
// This DEMO secret is NOT a paid-service API key — it is the symmetric secret
// that both the (mocked) Stripe sender and our verifier share, exactly as a
// real `whsec_...` would be. It is intentionally checked in for the demo.
import crypto from "crypto";

const DEMO_WEBHOOK_SECRET = "whsec_demo_iq_backend_wiring_poc";

export function signPayload(rawBody: string): string {
  const mac = crypto
    .createHmac("sha256", DEMO_WEBHOOK_SECRET)
    .update(rawBody, "utf8")
    .digest("hex");
  return `sha256=${mac}`;
}

export function verifySignature(rawBody: string, signature: string | null): boolean {
  if (!signature) return false;
  const expected = signPayload(rawBody);
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Canonical Stripe-style event builder. Both the checkout endpoint and the
// attempt endpoint must produce byte-identical payloads so the signature the
// webhook verifies matches exactly — so the serialization lives in ONE place.
import { signPayload } from "./sign";

export function buildPaidEvent(sessionId: string): {
  payload: string;
  signature: string;
} {
  const event = {
    id: `evt_${sessionId}`,
    type: "checkout.session.completed",
    data: { object: { id: sessionId, payment_status: "paid" } },
  };
  const payload = JSON.stringify(event);
  return { payload, signature: signPayload(payload) };
}

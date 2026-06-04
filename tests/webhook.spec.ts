import { test, expect } from "@playwright/test";

// Acceptance criterion 5:
// The whole flow runs with webhook signature verification working. A forged
// signature is rejected; a correctly signed event is accepted and marks paid.
test("webhook rejects an event with an invalid signature", async ({ request }) => {
  // Create an attempt + payment intent to obtain a real signed event.
  const checkout = await request.post("/api/checkout", {
    data: { answers: [0, 0, 0], email: "sig@example.com" },
  });
  expect(checkout.ok()).toBeTruthy();
  const { payload } = await checkout.json();

  const res = await request.post("/api/webhook", {
    headers: { "x-demo-signature": "sha256=forged-not-valid" },
    data: payload,
  });
  expect(res.status()).toBe(400);
});

test("webhook accepts a correctly signed event and marks the attempt paid", async ({
  request,
}) => {
  const checkout = await request.post("/api/checkout", {
    data: { answers: [0, 0, 0], email: "sig2@example.com" },
  });
  const { id, payload, signature } = await checkout.json();

  const res = await request.post("/api/webhook", {
    headers: { "x-demo-signature": signature },
    // Send the exact bytes that were signed.
    data: payload,
  });
  expect(res.status()).toBe(200);

  const attempt = await (await request.get(`/api/attempt/${id}`)).json();
  expect(attempt.paid).toBe(true);
  expect(attempt.ai_summary.length).toBeGreaterThan(10);
});

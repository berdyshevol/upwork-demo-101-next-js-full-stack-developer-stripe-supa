import { test, expect } from "@playwright/test";
import { completeQuiz, payWithTestCard } from "./helpers";

// Acceptance criterion 2:
// After payment, a new attempt row exists with paid = true and an ai_summary
// filled in (default mock-mode summary, no API key required).
test("after payment the attempt is persisted with paid=true and a non-empty ai_summary", async ({
  page,
  request,
}) => {
  const id = await completeQuiz(page, "persist@example.com");
  await payWithTestCard(page);

  const res = await request.get(`/api/attempt/${id}`);
  expect(res.ok()).toBeTruthy();
  const attempt = await res.json();

  expect(attempt.id).toBe(id);
  expect(attempt.paid).toBe(true);
  expect(attempt.email).toBe("persist@example.com");
  expect(typeof attempt.score).toBe("number");
  expect(typeof attempt.ai_summary).toBe("string");
  expect(attempt.ai_summary.length).toBeGreaterThan(10);
  expect(attempt.created_at).toBeTruthy();
});

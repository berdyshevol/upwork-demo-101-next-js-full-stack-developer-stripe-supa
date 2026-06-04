import { test, expect } from "@playwright/test";
import { completeQuiz, payWithTestCard } from "./helpers";

// Acceptance criterion 3:
// A transactional (Resend) email is sent to the entered address containing the
// AI result summary. The demo records the outbound email and surfaces it.
test("a result email is dispatched to the entered address after payment", async ({
  page,
  request,
}) => {
  const id = await completeQuiz(page, "inbox@example.com");
  await payWithTestCard(page);

  // The result page confirms delivery to the address the taker entered.
  await expect(
    page.getByText(/emailed your result to inbox@example.com/i)
  ).toBeVisible();

  // The outbound email is recorded server-side and contains the AI summary.
  const res = await request.get(`/api/emails?attempt=${id}`);
  expect(res.ok()).toBeTruthy();
  const { emails } = await res.json();
  expect(emails.length).toBe(1);
  expect(emails[0].to).toBe("inbox@example.com");
  expect(emails[0].body).toContain("IQ");
  expect(emails[0].body.length).toBeGreaterThan(20);
});

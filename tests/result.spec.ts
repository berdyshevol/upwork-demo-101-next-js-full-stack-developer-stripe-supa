import { test, expect } from "@playwright/test";
import { completeQuiz, payWithTestCard } from "./helpers";

// Acceptance criterion 4:
// /result/[id] displays the score and Claude-generated summary for the paid
// attempt only. Unpaid attempts must NOT reveal the result.
test("result page shows score and summary for a paid attempt", async ({ page }) => {
  await completeQuiz(page);
  await payWithTestCard(page);

  await expect(page.getByTestId("result-score")).toBeVisible();
  await expect(page.getByTestId("result-score")).toContainText(/\d/);
  await expect(page.getByTestId("ai-summary")).toBeVisible();
  await expect(page.getByTestId("ai-summary")).toContainText(/IQ/i);
});

test("result page gates an unpaid attempt behind a payment notice", async ({ page }) => {
  // Reach checkout but do NOT pay, then visit the result directly.
  const id = await completeQuiz(page);
  await page.goto(`/result/${id}`);

  await expect(page.getByText(/payment required/i)).toBeVisible();
  await expect(page.getByTestId("ai-summary")).toHaveCount(0);
});

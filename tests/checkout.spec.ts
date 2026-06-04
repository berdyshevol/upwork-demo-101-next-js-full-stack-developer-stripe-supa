import { test, expect } from "@playwright/test";
import { completeQuiz, payWithTestCard } from "./helpers";

// Acceptance criterion 1:
// Complete /quiz -> Stripe Checkout opens with Apple/Google Pay available,
// test card 4242 succeeds.
test("quiz submit opens checkout with Apple/Google Pay and 4242 test card succeeds", async ({
  page,
}) => {
  await completeQuiz(page);

  // Checkout (Stripe-style) is open with wallet options.
  await expect(page.getByRole("button", { name: /apple pay/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /google pay/i })).toBeVisible();
  await expect(page.getByText(/test mode/i)).toBeVisible();

  await payWithTestCard(page);

  // Landed on the paid result page.
  await expect(page).toHaveURL(/\/result\/[0-9a-f-]+/);
});

// Edge case: a non-4242 card is declined and the user stays on checkout.
test("checkout declines a non-4242 card", async ({ page }) => {
  await completeQuiz(page);
  await page.getByLabel(/card number/i).fill("4000 0000 0000 0002");
  await page.getByRole("button", { name: /^pay /i }).click();
  await expect(page.getByText(/card declined/i)).toBeVisible();
  await expect(page).toHaveURL(/\/checkout\/[0-9a-f-]+/);
});

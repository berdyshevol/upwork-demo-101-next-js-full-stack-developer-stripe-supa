import { Page, expect } from "@playwright/test";

export const MOCK_BYOK = {
  provider: "mock",
  apiKey: "test",
  model: "mock",
};

/** Seed localStorage.byok before any app script runs. */
export async function seedByok(page: Page, byok: object) {
  await page.addInitScript((value) => {
    window.localStorage.setItem("byok", JSON.stringify(value));
  }, byok);
}

/** Answer all 3 quiz questions, fill email, and submit. Returns the attempt id. */
export async function completeQuiz(page: Page, email = "taker@example.com") {
  await page.goto("/quiz");
  // Each question exposes a correct option marked data-correct="true".
  const questions = page.locator('[data-testid^="question-"]');
  const count = await questions.count();
  expect(count).toBe(3);
  for (let i = 0; i < count; i++) {
    await questions.nth(i).locator('[data-correct="true"]').first().check();
  }
  await page.getByLabel(/email/i).fill(email);
  await page.getByRole("button", { name: /continue to payment/i }).click();
  await page.waitForURL(/\/checkout\/[0-9a-f-]+/);
  const id = page.url().split("/checkout/")[1];
  return id;
}

/** Drive the mock Stripe checkout to a successful payment with the 4242 test card. */
export async function payWithTestCard(page: Page) {
  await expect(page.getByRole("button", { name: /apple pay/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /google pay/i })).toBeVisible();
  await page.getByLabel(/card number/i).fill("4242 4242 4242 4242");
  await page.getByRole("button", { name: /^pay /i }).click();
  await page.waitForURL(/\/result\/[0-9a-f-]+/);
}

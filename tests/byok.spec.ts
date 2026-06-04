import { test, expect } from "@playwright/test";
import { completeQuiz, payWithTestCard, seedByok, MOCK_BYOK } from "./helpers";

// BYOK gate (from build constraints): with no key, the live-AI feature is
// disabled and an inline hint is shown. Non-AI flow still works fully.
test("without a key the live-AI regenerate is gated with a settings hint", async ({
  page,
}) => {
  await completeQuiz(page);
  await payWithTestCard(page);

  await expect(
    page.getByText(/choose a provider and paste your api key in settings/i)
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /regenerate with live ai/i })).toBeDisabled();
});

// BYOK happy path: with a key set (mock provider), live AI works and returns
// deterministic output without any real API call.
test("with a mock provider key the live-AI regenerate produces a summary", async ({
  page,
}) => {
  await seedByok(page, MOCK_BYOK);
  await completeQuiz(page);
  await payWithTestCard(page);

  const regenerate = page.getByRole("button", { name: /regenerate with live ai/i });
  await expect(regenerate).toBeEnabled();
  await regenerate.click();

  await expect(page.getByTestId("ai-summary")).toContainText(/\[mock anthropic\]/i);
});

// Settings page persists the BYOK blob and adapts the model list per provider.
test("settings saves provider, key and model to localStorage.byok", async ({ page }) => {
  await page.goto("/settings");

  await page.getByLabel(/provider/i).selectOption("openai");
  await expect(page.getByLabel(/openai api key/i)).toBeVisible();
  // Model options updated for OpenAI.
  await expect(page.getByRole("option", { name: "gpt-4o-mini" })).toBeAttached();

  await page.getByLabel(/openai api key/i).fill("sk-test-123");
  await page.getByLabel(/model/i).selectOption("gpt-4o");
  await page.getByRole("button", { name: /^save/i }).click();

  const stored = await page.evaluate(() => window.localStorage.getItem("byok"));
  expect(stored).toBeTruthy();
  const byok = JSON.parse(stored!);
  expect(byok).toEqual({ provider: "openai", apiKey: "sk-test-123", model: "gpt-4o" });

  // Clear wipes it.
  await page.getByRole("button", { name: /^clear/i }).click();
  const cleared = await page.evaluate(() => window.localStorage.getItem("byok"));
  expect(cleared).toBeNull();
});

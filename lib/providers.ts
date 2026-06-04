// BYOK provider catalogue. The first model in each list is the default.
export type ProviderId = "anthropic" | "openai" | "google";

export const PROVIDERS: Record<
  ProviderId,
  { label: string; keyLabel: string; models: string[] }
> = {
  anthropic: {
    label: "Anthropic",
    keyLabel: "Anthropic API key",
    models: ["claude-haiku-4-5", "claude-sonnet-4-6", "claude-opus-4-7"],
  },
  openai: {
    label: "OpenAI",
    keyLabel: "OpenAI API key",
    models: ["gpt-4o-mini", "gpt-4o", "o1-mini"],
  },
  google: {
    label: "Google",
    keyLabel: "Google API key",
    models: ["gemini-2.0-flash", "gemini-2.5-pro"],
  },
};

export type Byok = { provider: string; apiKey: string; model: string };

export function readByok(): Byok | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("byok");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Byok;
    if (!parsed.provider || !parsed.apiKey) return null;
    return parsed;
  } catch {
    return null;
  }
}

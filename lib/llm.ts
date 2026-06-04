// Client-side BYOK LLM access via the Vercel AI SDK. The visitor's key is read
// from localStorage and the call goes browser -> provider directly; it never
// touches our server. Provider "mock" returns deterministic canned text so the
// flow (and the Playwright tests) work with no real key.
import type { Byok } from "./providers";

export type SummaryContext = { score: number; iq: number };

function prompt({ score, iq }: SummaryContext): string {
  return (
    `You are scoring a short 3-question sample IQ screener. The taker got ` +
    `${score}/3 correct, mapping to an estimated IQ band of ${iq}. Write a ` +
    `warm, 2-sentence personalized result blurb. Mention "IQ" explicitly. No markdown.`
  );
}

export async function generateLiveSummary(
  byok: Byok,
  ctx: SummaryContext
): Promise<string> {
  if (!byok || byok.provider === "mock") {
    return (
      `[mock anthropic] Your estimated IQ band is ${ctx.iq} from ${ctx.score}/3 ` +
      `correct — crisp reasoning on this short sample. (Set a real provider key ` +
      `in Settings to call a live model.)`
    );
  }

  const { generateText } = await import("ai");
  const model = await resolveModel(byok);
  const { text } = await generateText({ model, prompt: prompt(ctx) });
  return text.trim();
}

async function resolveModel(byok: Byok) {
  const { provider, apiKey, model } = byok;
  switch (provider) {
    case "anthropic": {
      const { createAnthropic } = await import("@ai-sdk/anthropic");
      // Direct browser calls require Anthropic's explicit opt-in header.
      return createAnthropic({
        apiKey,
        headers: { "anthropic-dangerous-direct-browser-access": "true" },
      })(model);
    }
    case "openai": {
      const { createOpenAI } = await import("@ai-sdk/openai");
      return createOpenAI({ apiKey })(model);
    }
    case "google": {
      const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
      return createGoogleGenerativeAI({ apiKey })(model);
    }
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

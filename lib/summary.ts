// Server-side, key-free result blurb. This is the "mock mode" AI summary that
// the webhook persists so the demo works end-to-end without any credentials.
// A live, BYOK-powered regeneration is offered on the result page (lib/llm.ts).
import { iqEstimate } from "./quiz";

export function buildSummary(score: number): string {
  const iq = iqEstimate(score);
  const band =
    score >= 3
      ? "exceptional pattern recognition and clean deductive reasoning"
      : score === 2
        ? "solid reasoning with a strong grasp of analogies and sequences"
        : score === 1
          ? "a promising baseline with room to sharpen abstract reasoning"
          : "an early-stage baseline — the fundamentals are there to build on";

  return (
    `Your estimated IQ band on this sample is ${iq} (${score}/3 correct). ` +
    `The pattern of your answers points to ${band}. ` +
    `On the full assessment, expect deeper sections on working memory, ` +
    `spatial rotation, and timed logic to refine this estimate.`
  );
}

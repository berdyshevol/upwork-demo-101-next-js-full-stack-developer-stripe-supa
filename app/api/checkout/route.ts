import { NextResponse } from "next/server";
import { scoreAnswers } from "@/lib/quiz";
import { createAttempt } from "@/lib/store";
import { buildPaidEvent } from "@/lib/events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Creates the attempt and a Stripe-style Checkout Session. In a live build this
// is where `stripe.checkout.sessions.create({ mode: "payment", ... })` runs;
// here we model the session locally so the demo needs no Stripe keys.
export async function POST(req: Request) {
  let body: { answers?: number[]; email?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = (body.email ?? "").trim();
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "A valid email is required" }, { status: 400 });
  }

  const answers = Array.isArray(body.answers) ? body.answers : [];
  const score = scoreAnswers(answers);
  const attempt = createAttempt({ score, email });

  // The signed event is what the mock Checkout page will POST to the webhook
  // once the test card is accepted (signature created by the "Stripe" side).
  const { payload, signature } = buildPaidEvent(attempt.stripe_session_id);

  return NextResponse.json({
    id: attempt.id,
    url: `/checkout/${attempt.id}`,
    stripe_session_id: attempt.stripe_session_id,
    payload,
    signature,
  });
}

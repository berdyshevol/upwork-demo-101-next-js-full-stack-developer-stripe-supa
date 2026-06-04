import { NextResponse } from "next/server";
import { verifySignature } from "@/lib/sign";
import { buildSummary } from "@/lib/summary";
import {
  findBySession,
  updateAttempt,
  recordEmail,
} from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Stripe webhook. Verifies the signature over the RAW body, then on
// checkout.session.completed: persists the attempt as paid (Supabase),
// generates the AI summary (Claude/mock), and sends the email (Resend).
export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get("x-demo-signature");

  if (!verifySignature(raw, signature)) {
    return NextResponse.json(
      { error: "Webhook signature verification failed" },
      { status: 400 }
    );
  }

  let event: { type?: string; data?: { object?: { id?: string } } };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true, ignored: event.type }, { status: 200 });
  }

  const sessionId = event.data?.object?.id;
  const attempt = sessionId ? findBySession(sessionId) : undefined;
  if (!attempt) {
    return NextResponse.json({ error: "Unknown session" }, { status: 404 });
  }

  if (attempt.paid) {
    return NextResponse.json({ received: true, idempotent: true }, { status: 200 });
  }

  const ai_summary = buildSummary(attempt.score);
  updateAttempt(attempt.id, { paid: true, ai_summary, email_sent: true });

  recordEmail({
    attempt_id: attempt.id,
    to: attempt.email,
    subject: "Your IQ result is ready",
    body: `Hi — your IQ screener result:\n\n${ai_summary}\n\nView it: /result/${attempt.id}`,
    sent_at: new Date().toISOString(),
  });

  return NextResponse.json({ received: true }, { status: 200 });
}

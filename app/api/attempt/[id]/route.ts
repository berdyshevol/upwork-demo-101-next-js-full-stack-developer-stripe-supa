import { NextResponse } from "next/server";
import { getAttempt } from "@/lib/store";
import { buildPaidEvent } from "@/lib/events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Reads an attempt. Paid attempts expose the score + AI summary. Unpaid
// attempts expose ONLY enough to complete payment (the signed event) and never
// leak the result — this is what gates /result/[id] behind payment.
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const attempt = getAttempt(id);
  if (!attempt) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const base = {
    id: attempt.id,
    score: attempt.score,
    email: attempt.email,
    paid: attempt.paid,
    created_at: attempt.created_at,
  };

  if (attempt.paid) {
    return NextResponse.json({
      ...base,
      ai_summary: attempt.ai_summary,
      email_sent: attempt.email_sent,
    });
  }

  const { payload, signature } = buildPaidEvent(attempt.stripe_session_id);
  return NextResponse.json({ ...base, ai_summary: null, payload, signature });
}

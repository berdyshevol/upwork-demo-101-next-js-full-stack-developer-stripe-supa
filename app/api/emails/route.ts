import { NextResponse } from "next/server";
import { emailsForAttempt } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Inspect the outbound (Resend) emails recorded for an attempt. In production
// this would be Resend's dashboard / logs; here it's an in-memory mailbox so
// the demo's email step is verifiable.
export async function GET(req: Request) {
  const attempt = new URL(req.url).searchParams.get("attempt");
  if (!attempt) {
    return NextResponse.json({ error: "attempt query param required" }, { status: 400 });
  }
  return NextResponse.json({ emails: emailsForAttempt(attempt) });
}

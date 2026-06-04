// In-memory "Supabase" stand-in. The PRD's data model is the `attempts` table;
// for this deployable demo we keep it in a process-global Map (no external keys
// at runtime). Shape mirrors the Postgres columns 1:1.
import crypto from "crypto";

export type Attempt = {
  id: string; // uuid
  score: number; // int (0-3 correct on the sample quiz)
  email: string;
  paid: boolean;
  stripe_session_id: string;
  ai_summary: string | null;
  created_at: string; // timestamptz (ISO)
  email_sent: boolean;
};

export type OutboundEmail = {
  attempt_id: string;
  to: string;
  subject: string;
  body: string;
  sent_at: string;
};

type DB = {
  attempts: Map<string, Attempt>;
  emails: OutboundEmail[];
};

// Survive Next.js dev hot-reloads / route module re-evaluation.
const g = globalThis as unknown as { __iqDemoDB?: DB };
const db: DB = (g.__iqDemoDB ??= { attempts: new Map(), emails: [] });

export function createAttempt(input: {
  score: number;
  email: string;
}): Attempt {
  const id = crypto.randomUUID();
  const attempt: Attempt = {
    id,
    score: input.score,
    email: input.email,
    paid: false,
    stripe_session_id: `cs_test_${crypto.randomBytes(12).toString("hex")}`,
    ai_summary: null,
    created_at: new Date().toISOString(),
    email_sent: false,
  };
  db.attempts.set(id, attempt);
  return attempt;
}

export function getAttempt(id: string): Attempt | undefined {
  return db.attempts.get(id);
}

export function findBySession(sessionId: string): Attempt | undefined {
  for (const a of db.attempts.values()) {
    if (a.stripe_session_id === sessionId) return a;
  }
  return undefined;
}

export function updateAttempt(id: string, patch: Partial<Attempt>): Attempt | undefined {
  const a = db.attempts.get(id);
  if (!a) return undefined;
  Object.assign(a, patch);
  db.attempts.set(id, a);
  return a;
}

export function recordEmail(email: OutboundEmail) {
  db.emails.push(email);
}

export function emailsForAttempt(attemptId: string): OutboundEmail[] {
  return db.emails.filter((e) => e.attempt_id === attemptId);
}

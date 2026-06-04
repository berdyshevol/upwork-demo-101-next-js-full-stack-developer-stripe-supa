"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { QUESTIONS } from "@/lib/quiz";

export default function QuizPage() {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.includes("@")) {
      setError("Please enter a valid email so we can send your result.");
      return;
    }
    setSubmitting(true);
    const ordered = QUESTIONS.map((_, i) => answers[i] ?? -1);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: ordered, email }),
      });
      if (!res.ok) throw new Error("Could not start checkout");
      const data = await res.json();
      router.push(data.url);
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 pt-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Sample IQ screener</h1>
        <p className="text-slate-300">
          Three quick items — a stand-in for your full question bank. Answer,
          then pay to unlock your Claude-written result.
        </p>
      </div>

      {QUESTIONS.map((q, i) => (
        <fieldset key={q.id} data-testid={`question-${q.id}`} className="card">
          <legend className="mb-3 font-medium">
            {i + 1}. {q.prompt}
          </legend>
          <div className="space-y-2">
            {q.options.map((opt, oi) => (
              <label
                key={oi}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 px-3 py-2 hover:bg-white/5"
              >
                <input
                  type="radio"
                  name={q.id}
                  value={oi}
                  data-correct={oi === q.correct ? "true" : "false"}
                  checked={answers[i] === oi}
                  onChange={() => setAnswers((a) => ({ ...a, [i]: oi }))}
                  className="accent-brand"
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <div className="card space-y-3">
        <div>
          <label htmlFor="email" className="label">
            Email for your result
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="input"
            required
          />
        </div>
        {error && <p className="text-sm text-rose-400">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Starting checkout…" : "Continue to payment →"}
        </button>
        <p className="text-xs text-slate-400">
          Test mode — no real charge. You&apos;ll use Stripe&apos;s{" "}
          <code>4242…</code> test card on the next screen.
        </p>
      </div>
    </form>
  );
}

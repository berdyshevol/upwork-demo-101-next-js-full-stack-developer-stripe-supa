"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { iqEstimate } from "@/lib/quiz";
import { readByok } from "@/lib/providers";
import { generateLiveSummary } from "@/lib/llm";

type Attempt = {
  id: string;
  score: number;
  email: string;
  paid: boolean;
  ai_summary: string | null;
  email_sent?: boolean;
};

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [hasKey, setHasKey] = useState(false);
  const [busy, setBusy] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  useEffect(() => {
    setHasKey(readByok() !== null);
    fetch(`/api/attempt/${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: Attempt) => {
        setAttempt(data);
        setSummary(data.ai_summary);
      })
      .catch(() => setNotFound(true));
  }, [id]);

  async function regenerate() {
    const byok = readByok();
    if (!byok || !attempt) return;
    setBusy(true);
    setLiveError(null);
    try {
      const text = await generateLiveSummary(byok, {
        score: attempt.score,
        iq: iqEstimate(attempt.score),
      });
      setSummary(text);
    } catch (e) {
      setLiveError(
        `Live AI call failed: ${(e as Error).message}. Check your key in Settings.`
      );
    } finally {
      setBusy(false);
    }
  }

  if (notFound) {
    return <p className="pt-10 text-rose-400">No attempt found for this link.</p>;
  }
  if (!attempt) {
    return <p className="pt-10 text-slate-300">Loading your result…</p>;
  }

  if (!attempt.paid) {
    return (
      <div className="space-y-4 pt-10">
        <h1 className="text-2xl font-bold">Payment required</h1>
        <p className="text-slate-300">
          This result is locked until checkout is complete. Your answers are
          saved — finish payment to unlock your Claude-written summary.
        </p>
        <Link href={`/checkout/${id}`} className="btn btn-primary">
          Complete payment →
        </Link>
      </div>
    );
  }

  const iq = iqEstimate(attempt.score);

  return (
    <div className="space-y-6 pt-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Your result</h1>
        <p className="text-sm text-emerald-400">
          ✓ Payment confirmed · We emailed your result to {attempt.email}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card sm:col-span-1">
          <p className="text-sm text-slate-400">Estimated IQ band</p>
          <p data-testid="result-score" className="mt-1 text-4xl font-bold">
            {iq}
          </p>
          <p className="mt-1 text-sm text-slate-400">
            {attempt.score}/3 correct
          </p>
        </div>

        <div className="card sm:col-span-2">
          <p className="text-sm text-slate-400">Personalized summary</p>
          <p data-testid="ai-summary" className="mt-2 leading-relaxed">
            {summary}
          </p>
        </div>
      </div>

      <div className="card space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Live AI (bring your own key)</h2>
            <p className="text-sm text-slate-400">
              Re-write this summary with your chosen model. The call goes from
              your browser straight to the provider.
            </p>
          </div>
          <button
            type="button"
            onClick={regenerate}
            disabled={!hasKey || busy}
            className="btn btn-primary whitespace-nowrap"
          >
            {busy ? "Generating…" : "Regenerate with live AI"}
          </button>
        </div>
        {!hasKey && (
          <p className="rounded-lg border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-sm text-amber-200">
            Choose a provider and paste your API key in Settings to enable live
            AI.
          </p>
        )}
        {liveError && <p className="text-sm text-rose-400">{liveError}</p>}
      </div>
    </div>
  );
}

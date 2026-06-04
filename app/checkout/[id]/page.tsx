"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const PRICE_LABEL = "$19.00";

type Intent = {
  id: string;
  email: string;
  paid: boolean;
  payload?: string;
  signature?: string;
};

export default function CheckoutPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [intent, setIntent] = useState<Intent | null>(null);
  const [card, setCard] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    fetch(`/api/attempt/${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: Intent) => {
        if (data.paid) router.replace(`/result/${id}`);
        else setIntent(data);
      })
      .catch(() => setError("Checkout session not found."));
  }, [id, router]);

  async function settle(method: "card" | "wallet") {
    if (!intent?.payload || !intent.signature) return;
    setError(null);

    if (method === "card") {
      const digits = card.replace(/\s+/g, "");
      // Stripe test card: 4242 4242 4242 4242 succeeds; others are declined.
      if (!digits.startsWith("4242")) {
        setError("Card declined. Use the 4242 4242 4242 4242 test card.");
        return;
      }
    }

    setPaying(true);
    const res = await fetch("/api/webhook", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-demo-signature": intent.signature,
      },
      body: intent.payload,
    });
    if (res.ok) {
      router.push(`/result/${id}`);
    } else {
      setPaying(false);
      setError("Payment could not be confirmed. Please try again.");
    }
  }

  if (error && !intent) {
    return <p className="pt-10 text-rose-400">{error}</p>;
  }
  if (!intent) {
    return <p className="pt-10 text-slate-300">Loading secure checkout…</p>;
  }

  return (
    <div className="space-y-5 pt-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Secure checkout</h1>
        <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-medium text-amber-300">
          Stripe · Test mode
        </span>
      </div>

      <div className="card space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-slate-300">IQ result unlock</span>
          <span className="font-semibold">{PRICE_LABEL}</span>
        </div>
        <p className="text-xs text-slate-400">Emailed to {intent.email}</p>
      </div>

      <div className="card space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => settle("wallet")}
            disabled={paying}
            className="btn bg-white text-black hover:bg-slate-200"
          >
             Apple Pay
          </button>
          <button
            type="button"
            onClick={() => settle("wallet")}
            disabled={paying}
            className="btn btn-ghost"
          >
            G Pay · Google Pay
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-white/10" />
          or pay with card
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <div>
          <label htmlFor="card" className="label">
            Card number
          </label>
          <input
            id="card"
            inputMode="numeric"
            value={card}
            onChange={(e) => setCard(e.target.value)}
            placeholder="4242 4242 4242 4242"
            className="input"
          />
        </div>

        {error && <p className="text-sm text-rose-400">{error}</p>}

        <button
          type="button"
          onClick={() => settle("card")}
          disabled={paying}
          className="btn btn-primary w-full"
        >
          {paying ? "Confirming payment…" : `Pay ${PRICE_LABEL}`}
        </button>
      </div>
    </div>
  );
}

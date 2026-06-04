import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="space-y-4 pt-6">
        <p className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
          Proof-of-concept · live backend vertical
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          The exact stack your IQ test needs, wired end-to-end.
        </h1>
        <p className="max-w-2xl text-lg text-slate-300">
          One working slice of your spec: a sample quiz pays through{" "}
          <strong>Stripe Checkout</strong>, a verified webhook persists the
          attempt to <strong>Supabase</strong>, <strong>Claude</strong> writes a
          personalized result, and <strong>Resend</strong> emails it — all
          deployed on <strong>Vercel</strong>.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/quiz" className="btn btn-primary">
            Start the sample quiz →
          </Link>
          <Link href="/settings" className="btn btn-ghost">
            Configure AI (BYOK)
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {[
          {
            t: "Stripe Checkout + webhooks",
            d: "Test-mode Checkout with Apple Pay & Google Pay. Webhook signatures verified over the raw body before anything is trusted.",
          },
          {
            t: "Supabase persistence",
            d: "Each attempt becomes an `attempts` row: score, email, paid, stripe_session_id, ai_summary, created_at.",
          },
          {
            t: "Claude-generated result",
            d: "A short, personalized blurb generated for the paid attempt — bring your own key (Anthropic / OpenAI / Google).",
          },
          {
            t: "Resend transactional email",
            d: "The result summary is emailed to the address from the quiz the moment payment is confirmed.",
          },
        ].map((f) => (
          <div key={f.t} className="card">
            <h3 className="font-semibold">{f.t}</h3>
            <p className="mt-1 text-sm text-slate-300">{f.d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

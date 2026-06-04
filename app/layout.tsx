import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "IQ Test — Backend Wiring PoC",
  description:
    "End-to-end vertical slice: Quiz → Stripe Checkout → Supabase → Claude → Resend, deployed on Vercel.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5">
          <Link href="/" className="font-semibold tracking-tight">
            IQ<span className="text-brand">·</span>wiring
          </Link>
          <nav className="flex items-center gap-4 text-sm text-slate-300">
            <Link href="/quiz" className="hover:text-white">
              Take the quiz
            </Link>
            <Link href="/settings" className="hover:text-white">
              Settings
            </Link>
          </nav>
        </header>
        <main className="mx-auto max-w-3xl px-5 pb-24">{children}</main>
      </body>
    </html>
  );
}

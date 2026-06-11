import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import SettingsDialog from "@/components/SettingsDialog";

export const metadata: Metadata = {
  title: "Competitive Intel — casino game ranking intelligence",
  description:
    "Demo: LLM-powered competitive intelligence for casino/betting game rankings. Seeded snapshots, deterministic diff engine, traceable AI briefs.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-40">
          <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="font-semibold tracking-tight text-slate-100">
                Competitive Intel
              </span>
              <span className="text-xs text-slate-500 hidden sm:inline">
                casino game ranking intelligence
              </span>
            </Link>
            <nav className="ml-auto flex items-center gap-4 text-sm">
              <Link href="/" className="text-slate-300 hover:text-white">
                Dashboard
              </Link>
              <Link href="/schema" className="text-slate-300 hover:text-white">
                Schema
              </Link>
              <SettingsDialog />
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 flex-1">
          {children}
        </main>

        <footer className="border-t border-slate-800 mt-8">
          <div className="mx-auto max-w-6xl px-4 py-4 text-xs text-slate-500 leading-relaxed">
            <p>
              <span className="font-medium text-slate-400">Demo scope:</span>{" "}
              seeded 7-day snapshots, deterministic diff engine, precomputed +
              BYOK-regenerated AI briefs. Real scraping pipeline, weekly
              executive briefs and Hetzner/AWS infrastructure are on the
              production roadmap — intentionally out of scope here.
            </p>
            <p className="mt-1">
              No server-side LLM keys: live regeneration only ever uses the
              key you paste in Settings (stored in your browser).
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}

"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/app/components/app-shell";
import { Clock4, QrCode, Users2, Zap } from "lucide-react";

interface ScanRecord {
  id: string;
  eventType: string;
  ipAddress?: string;
  browser?: string;
  device?: string;
  userAgent?: string;
  createdAt: string;
  session: {
    id: string;
    title: string;
    joinToken: string;
  };
}

export default function ScansPage() {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadScans() {
      const response = await fetch("/api/scans");
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(payload.message || "Unable to load scan history.");
      } else {
        setScans(payload.scans || []);
      }
      setLoading(false);
    }
    loadScans();
  }, []);

  return (
    <AppShell>
      <main className="min-h-screen px-4 py-6 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-[32px] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-white/10 bg-white/5 p-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-indigo-300">Scan history</p>
              <h1 className="text-2xl font-semibold">QR scan analytics</h1>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/70 px-4 py-2 text-sm text-slate-300">
              <QrCode size={16} /> Live session scans
            </div>
          </header>

          <div className="mt-6 grid gap-4">
            {loading ? (
              <div className="rounded-[24px] border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-400">Loading scan history...</div>
            ) : error ? (
              <div className="rounded-[24px] border border-rose-400/20 bg-rose-500/10 p-6 text-sm text-rose-200">{error}</div>
            ) : scans.length === 0 ? (
              <div className="rounded-[24px] border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-400">No scans recorded yet.</div>
            ) : (
              <div className="grid gap-4">
                {scans.map((scan) => (
                  <article key={scan.id} className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-slate-200">
                          <Zap size={16} />
                          <span className="font-semibold">{scan.eventType}</span>
                          <span className="rounded-full bg-white/5 px-2 py-1 text-xs uppercase tracking-[0.25em] text-slate-400">{new Date(scan.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="mt-2 text-sm text-slate-400">Session: {scan.session.title} ({scan.session.joinToken})</p>
                        <p className="mt-2 text-sm text-slate-300">IP: {scan.ipAddress || "unknown"} • Browser: {scan.browser || "unknown"} • Device: {scan.device || "unknown"}</p>
                      </div>
                      <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-300">{scan.userAgent ? scan.userAgent.slice(0, 40) + (scan.userAgent.length > 40 ? "..." : "") : "No agent"}</div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </AppShell>
  );
}

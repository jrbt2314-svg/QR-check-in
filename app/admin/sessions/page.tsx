"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/app/components/app-shell";
import { ArrowLeft, QrCode, RefreshCw } from "lucide-react";

interface SessionRecord {
  id: string;
  title: string;
  joinToken: string;
  status: string;
  createdAt: string;
  scanCount: number;
  successfulJoins: number;
  failedScans: number;
  duplicateScans: number;
}

export default function AdminSessionsPage() {
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSessions() {
      const response = await fetch("/api/sessions");
      const payload = await response.json();
      if (!response.ok || !payload.sessions) {
        setError(payload.message || "Unable to load sessions.");
      } else {
        setSessions(payload.sessions);
      }
      setLoading(false);
    }
    loadSessions();
  }, []);

  return (
    <AppShell>
      <main className="min-h-screen px-4 py-6 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-[32px] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-indigo-300">Admin sessions</p>
              <h1 className="text-2xl font-semibold">Session operations</h1>
            </div>
            <Link href="/admin" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10">
              <ArrowLeft size={16} /> Back
            </Link>
          </div>

          <div className="mt-6">
            {loading ? (
              <div className="rounded-[24px] border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-400">Loading sessions...</div>
            ) : error ? (
              <div className="rounded-[24px] border border-rose-400/20 bg-rose-500/10 p-6 text-sm text-rose-200">{error}</div>
            ) : sessions.length === 0 ? (
              <div className="rounded-[24px] border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-400">No sessions found.</div>
            ) : (
              <div className="space-y-4">
                {sessions.map((session) => (
                  <article key={session.id} className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-semibold">{session.title}</h2>
                        <p className="mt-1 text-sm text-slate-400">Token: {session.joinToken}</p>
                      </div>
                      <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white">{session.status}</div>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300">Scans: {session.scanCount}</div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300">Joins: {session.successfulJoins}</div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300">Failed: {session.failedScans}</div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300">Duplicate: {session.duplicateScans}</div>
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

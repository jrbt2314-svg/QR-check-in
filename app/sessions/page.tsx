"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PlusCircle, QrCode, Search, Sparkles } from "lucide-react";
import { AppShell } from "@/app/components/app-shell";

interface SessionRecord {
  id: string;
  sessionId: string;
  joinToken: string;
  joinUrl: string;
  qrUrl: string;
  title: string;
  description: string;
  venue?: string;
  date?: string;
  time?: string;
  category?: string;
  maxParticipants?: number;
  status: string;
  scanCount: number;
  successfulJoins: number;
  failedScans: number;
  duplicateScans: number;
  lastScannedAt?: string;
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadSessions() {
      const response = await fetch("/api/sessions");
      const payload = await response.json();
      setSessions(payload.sessions || []);
      setLoading(false);
    }
    loadSessions();
  }, []);

  async function refreshSessions() {
    const response = await fetch("/api/sessions");
    const payload = await response.json();
    setSessions(payload.sessions || []);
  }

  async function copyJoinLink(joinUrl: string) {
    await navigator.clipboard.writeText(joinUrl);
    setMessage("Join link copied to clipboard.");
  }

  async function downloadQr(qrUrl: string, label: string) {
    const link = document.createElement("a");
    link.href = qrUrl;
    link.download = `${label}-qr.png`;
    link.click();
  }

  async function regenerateToken(sessionId: string) {
    const response = await fetch(`/api/sessions/${sessionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "regenerate" }),
    });
    const payload = await response.json();
    if (response.ok && payload.ok) {
      setSessions((current) => current.map((session) => (session.id === sessionId ? { ...session, ...payload.session } : session)));
      setMessage("Join token regenerated successfully.");
      return;
    }
    setMessage(payload.message || "Unable to regenerate token.");
  }

  async function removeSession(sessionId: string) {
    if (!confirm("Delete this session and invalidate its QR code?")) return;
    const response = await fetch(`/api/sessions/${sessionId}`, { method: "DELETE" });
    const payload = await response.json();
    if (response.ok && payload.ok) {
      setSessions((current) => current.filter((session) => session.id !== sessionId));
      setMessage("Session deleted and QR link invalidated.");
      return;
    }
    setMessage(payload.message || "Unable to delete session.");
  }

  return (
    <AppShell>
      <div className="px-1 py-2 text-white sm:px-2 lg:px-0 lg:py-0">
        <div className="rounded-[32px] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-white/10 bg-white/5 p-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-indigo-300">Sessions</p>
              <h1 className="text-2xl font-semibold">Session management</h1>
              <p className="mt-2 text-sm text-slate-400">Create and publish QR-enabled session invites. Every QR points to the same join link and is invalidated automatically if deleted or regenerated.</p>
            </div>
            <Link href="/sessions/create" className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-4 py-2 text-sm font-medium text-white">
              <PlusCircle size={16} /> Create new session
            </Link>
          </header>

          <div className="mt-6 grid gap-4">
            {message ? (
              <div className="rounded-[24px] border border-indigo-400/20 bg-indigo-500/10 px-4 py-3 text-sm text-slate-200">{message}</div>
            ) : null}

            {loading ? (
              <div className="rounded-[24px] border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-400">Loading sessions...</div>
            ) : sessions.length === 0 ? (
              <div className="rounded-[24px] border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-400">No sessions yet. Create one to begin.</div>
            ) : (
              sessions.map((session) => (
                <article key={session.id} className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5">
                  <div className="grid gap-4 lg:grid-cols-[1.5fr_0.8fr]">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-indigo-300">
                            <Sparkles size={16} />
                            <h2 className="text-xl font-semibold">{session.title}</h2>
                          </div>
                          <p className="mt-2 text-sm text-slate-400">{session.description}</p>
                          <p className="mt-3 text-sm text-slate-300">Venue: {session.venue || "Online"}</p>
                          <p className="text-sm text-slate-300">When: {session.date || "TBD"} at {session.time || "TBD"}</p>
                        </div>
                        <div className="rounded-full border border-white/10 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-200">{session.status}</div>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
                          <span className="block text-xs uppercase tracking-[0.2em] text-slate-500">Join token</span>
                          <span className="mt-1 block break-all font-medium text-white">{session.joinToken}</span>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
                          <span className="block text-xs uppercase tracking-[0.2em] text-slate-500">Scans</span>
                          <span className="mt-1 block font-medium text-white">{session.scanCount}</span>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
                          <span className="block text-xs uppercase tracking-[0.2em] text-slate-500">Joins</span>
                          <span className="mt-1 block font-medium text-white">{session.successfulJoins}</span>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <button type="button" onClick={() => copyJoinLink(session.joinUrl)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:border-indigo-400/40 hover:bg-white/10">
                          Copy join link
                        </button>
                        <button type="button" onClick={() => downloadQr(session.qrUrl, session.sessionId)} className="rounded-full bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-400">
                          Download QR
                        </button>
                      </div>
                    </div>

                    <div className="rounded-[24px] border border-white/10 bg-slate-950/80 p-4">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Live QR preview</p>
                          <p className="mt-1 text-xs text-slate-400">Matches the join URL exactly</p>
                        </div>
                        <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">{session.scanCount} scans</span>
                      </div>
                      <img src={session.qrUrl} alt={`QR for ${session.title}`} className="h-52 w-full rounded-[20px] border border-white/10 object-contain" />
                      <div className="mt-4 space-y-2 text-sm text-slate-300">
                        <p><span className="font-medium text-slate-100">Join URL:</span> <span className="break-all text-slate-400">{session.joinUrl}</span></p>
                        <p><span className="font-medium text-slate-100">Last scanned:</span> {session.lastScannedAt ? new Date(session.lastScannedAt).toLocaleString() : "Never"}</p>
                        <p><span className="font-medium text-slate-100">Failed:</span> {session.failedScans} • Duplicate: {session.duplicateScans}</p>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button type="button" onClick={() => regenerateToken(session.id)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:border-amber-400/40 hover:bg-white/10">
                          Regenerate token
                        </button>
                        <button type="button" onClick={() => removeSession(session.id)} className="rounded-full border border-rose-400/20 bg-rose-500/10 px-4 py-2 text-sm text-rose-200 transition hover:bg-rose-500/20">
                          Delete session
                        </button>
                        <Link href={`/join/${session.joinToken}`} className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-4 py-2 text-sm font-medium text-white">
                          <QrCode size={14} /> Open join page
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

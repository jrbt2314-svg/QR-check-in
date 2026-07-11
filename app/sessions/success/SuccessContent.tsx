"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Copy, Download, QrCode, Sparkles } from "lucide-react";

interface SessionResult {
  id: string;
  sessionId: string;
  joinToken: string;
  joinUrl: string;
  qrUrl: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
}

export function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId");
  const [session, setSession] = useState<SessionResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSession() {
      if (!sessionId) {
        setError("Missing session identifier.");
        setLoading(false);
        return;
      }

      const response = await fetch(`/api/sessions/${sessionId}`);
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(payload.message || "Unable to load session details.");
        setLoading(false);
        return;
      }
      setSession(payload.session);
      setLoading(false);
    }
    loadSession();
  }, [sessionId]);

  function copyLink() {
    if (!session) return;
    navigator.clipboard.writeText(session.joinUrl);
  }

  return (
    <main className="min-h-screen px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl rounded-[32px] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
        <div className="rounded-[28px] border border-emerald-400/20 bg-emerald-500/10 p-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-200">
            <CheckCircle2 size={32} />
          </div>
          <h1 className="mt-4 text-3xl font-semibold">Session created successfully</h1>
          <p className="mt-3 text-sm text-slate-300">Your new session is ready. Share the QR or join link to begin registrations.</p>
        </div>

        {loading ? (
          <div className="mt-6 rounded-[28px] border border-white/10 bg-slate-900/70 p-6 text-center text-slate-300">Loading session assets…</div>
        ) : error ? (
          <div className="mt-6 rounded-[28px] border border-rose-400/20 bg-rose-500/10 p-6 text-center text-slate-200">{error}</div>
        ) : session ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="rounded-[28px] border border-white/10 bg-slate-900/70 p-6">
              <div className="mb-4 flex items-center gap-2 text-indigo-300"><Sparkles size={16} /> Session assets</div>
              <div className="space-y-4 text-sm text-slate-300">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">Session ID: {session.sessionId}</div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">Join token: {session.joinToken}</div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  Join URL: <a href={session.joinUrl} target="_blank" rel="noreferrer" className="text-indigo-200 underline hover:text-indigo-100">{session.joinUrl}</a>
                </div>
              </div>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-gradient-to-br from-slate-900 to-indigo-950/50 p-6">
              <div className="mx-auto flex h-64 w-64 items-center justify-center rounded-[24px] border border-white/10 bg-white/10 p-4 text-indigo-300">
                <img src={session.qrUrl} alt="Session QR code" className="h-full w-full object-contain" />
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={copyLink} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/15">
                  <Copy size={15} /> Copy join link
                </button>
                <a href={session.joinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-400">
                  <QrCode size={15} /> Open feedback form
                </a>
                <a href={session.qrUrl} download={`${session.sessionId}-qr.png`} className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-400">
                  <Download size={15} /> Download QR
                </a>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/scans" className="rounded-full border border-white/10 px-4 py-2 text-sm">View scan history</Link>
                <Link href="/sessions" className="rounded-full bg-slate-800 px-4 py-2 text-sm">Back to sessions</Link>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/app/components/app-shell";
import { ArrowLeft, MessageSquare } from "lucide-react";

interface FeedbackRecord {
  id: string;
  sessionId: string;
  joinToken: string;
  email: string;
  username: string;
  participantRole: string;
  overallRating: string;
  contentRelevance: string;
  followUpInterest: string;
  recommend: string;
  futureInterests: string[];
  comments: string;
  createdAt: string;
}

export default function AdminFeedbackPage() {
  const [feedback, setFeedback] = useState<FeedbackRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadFeedback() {
      const response = await fetch("/api/feedback");
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(payload.message || "Unable to load feedback.");
      } else {
        setFeedback(payload.feedback);
      }
      setLoading(false);
    }
    loadFeedback();
  }, []);

  return (
    <AppShell>
      <main className="min-h-screen px-4 py-6 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-[32px] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-indigo-300">Admin feedback</p>
              <h1 className="text-2xl font-semibold">Session feedback submissions</h1>
            </div>
            <Link href="/admin" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10">
              <ArrowLeft size={16} /> Back
            </Link>
          </div>

          <div className="mt-6">
            {loading ? (
              <div className="rounded-[24px] border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-400">Loading feedback...</div>
            ) : error ? (
              <div className="rounded-[24px] border border-rose-400/20 bg-rose-500/10 p-6 text-sm text-rose-200">{error}</div>
            ) : feedback.length === 0 ? (
              <div className="rounded-[24px] border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-400">No feedback has been submitted yet.</div>
            ) : (
              <div className="space-y-4">
                {feedback.map((entry) => (
                  <article key={entry.id} className="rounded-[24px] border border-white/10 bg-slate-900/70 p-6">
                    <div className="flex items-center justify-between gap-3 text-sm text-slate-400">
                      <div>Session token: {entry.joinToken}</div>
                      <div>{new Date(entry.createdAt).toLocaleString()}</div>
                    </div>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Participant</p>
                        <p className="mt-2 text-sm text-slate-200">{entry.username || "Anonymous"}</p>
                        <p className="mt-1 text-xs text-slate-400">{entry.email || "No email provided"}</p>
                        <p className="mt-1 text-xs text-slate-400">Role: {entry.participantRole || "Not provided"}</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Overall rating</p>
                        <p className="mt-2 text-sm text-slate-200">{entry.overallRating}</p>
                        <p className="mt-3 text-xs uppercase tracking-[0.2em] text-slate-400">Recommendation</p>
                        <p className="mt-2 text-sm text-slate-200">{entry.recommend}</p>
                      </div>
                    </div>
                    <div className="mt-4 grid gap-3 md:grid-cols-3">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Content relevance</p>
                        <p className="mt-2 text-sm text-slate-200">{entry.contentRelevance}</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Future interest</p>
                        <p className="mt-2 text-sm text-slate-200">{entry.followUpInterest}</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Future topics</p>
                        <p className="mt-2 text-sm text-slate-200">{entry.futureInterests.length ? entry.futureInterests.join(", ") : "None selected"}</p>
                      </div>
                    </div>
                    <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Notes</p>
                      <p className="mt-2 text-sm text-slate-200">{entry.comments || "No additional comments."}</p>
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

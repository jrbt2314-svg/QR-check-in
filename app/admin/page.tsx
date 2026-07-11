"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, Database, ShieldCheck, Users2 } from "lucide-react";
import { AppShell } from "@/app/components/app-shell";

interface AnalyticsSummary {
  totalUsers: number;
  totalSessions: number;
  activeSessions: number;
  totalAttendance: number;
  totalScans: number;
  successfulJoins: number;
  failedScans: number;
  duplicateScans: number;
  attendancePercentage: number;
  lastScannedAt?: string;
  recentParticipants: Array<{ name: string; joinedAt: string }>;
}

export default function AdminPage() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);

  useEffect(() => {
    async function loadAnalytics() {
      const response = await fetch("/api/analytics");
      const payload = await response.json();
      if (response.ok && payload.analytics) {
        setSummary(payload.analytics);
      }
    }
    loadAnalytics();

    const eventSource = new EventSource("/api/events");
    eventSource.addEventListener("attendance-update", async () => {
      const response = await fetch("/api/analytics");
      const payload = await response.json();
      if (response.ok && payload.analytics) {
        setSummary(payload.analytics);
      }
    });

    return () => eventSource.close();
  }, []);

  return (
    <AppShell>
      <div className="px-1 py-2 text-white sm:px-2 lg:px-0 lg:py-0">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="panel-glow rounded-[32px] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8"
        >
          <header className="rounded-[24px] border border-white/10 bg-gradient-to-r from-indigo-600/20 to-slate-900 p-6">
            <p className="text-sm uppercase tracking-[0.3em] text-indigo-300">Admin portal</p>
            <h1 className="mt-2 text-3xl font-semibold">Leadership and compliance command center</h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-300">Monitor live attendance, sessions, analytics, settings, and system health from one centralized workspace.</p>
          </header>

          <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <motion.article initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5">
              <p className="text-sm text-slate-400">Live attendance</p>
              <p className="mt-4 text-3xl font-semibold">{summary?.totalAttendance ?? 0}</p>
            </motion.article>
            <motion.article initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5">
              <p className="text-sm text-slate-400">Total scans</p>
              <p className="mt-4 text-3xl font-semibold">{summary?.totalScans ?? 0}</p>
            </motion.article>
            <motion.article initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.11 }} className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5">
              <p className="text-sm text-slate-400">Successful joins</p>
              <p className="mt-4 text-3xl font-semibold">{summary?.successfulJoins ?? 0}</p>
            </motion.article>
            <motion.article initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }} className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5">
              <p className="text-sm text-slate-400">Attendance %</p>
              <p className="mt-4 text-3xl font-semibold">{summary?.attendancePercentage ?? 0}%</p>
            </motion.article>
          </section>

          <section className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5">
              <h2 className="text-xl font-semibold">Live attendee feed</h2>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                {(summary?.recentParticipants ?? []).map((attendee) => (
                  <div key={`${attendee.name}-${attendee.joinedAt}`} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                    <p className="font-medium">{attendee.name}</p>
                    <p className="text-xs text-slate-400">{new Date(attendee.joinedAt).toLocaleString()}</p>
                  </div>
                ))}
                {!summary?.recentParticipants?.length ? <p className="text-slate-400">No attendance events yet.</p> : null}
              </div>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5">
              <h2 className="text-xl font-semibold">Operational snapshot</h2>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-slate-400">Failed scans</p>
                  <p className="mt-2 text-2xl font-semibold">{summary?.failedScans ?? 0}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-slate-400">Duplicate scans</p>
                  <p className="mt-2 text-2xl font-semibold">{summary?.duplicateScans ?? 0}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-slate-400">Last scanned</p>
                  <p className="mt-2 text-2xl font-semibold">{summary?.lastScannedAt ? new Date(summary.lastScannedAt).toLocaleString() : "—"}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 rounded-[28px] border border-white/10 bg-slate-900/70 p-5">
            <h2 className="text-xl font-semibold">Quick actions</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Link href="/admin/sessions" className="rounded-full border border-white/10 bg-white/5 px-4 py-3 text-center text-sm">Manage sessions</Link>
              <Link href="/admin/feedback" className="rounded-full border border-white/10 bg-white/5 px-4 py-3 text-center text-sm">View feedback</Link>
              <Link href="/settings" className="rounded-full border border-white/10 bg-white/5 px-4 py-3 text-center text-sm">Application settings</Link>
            </div>
          </section>
        </motion.div>
      </div>
    </AppShell>
  );
}

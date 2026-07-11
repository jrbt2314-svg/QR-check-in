"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Activity, ArrowUpRight, BadgeCheck, CalendarClock, LayoutDashboard, QrCode, Settings, ShieldCheck, Users2 } from "lucide-react";
import { AppShell } from "@/app/components/app-shell";

interface SessionSummary {
  id: string;
  title: string;
  venue: string;
  date: string;
  status: string;
}

interface DashboardData {
  stats: {
    totalUsers: number;
    totalSessions: number;
    activeSessions: number;
    totalAttendance: number;
    todaysRegistrations: number;
  };
  sessions: SessionSummary[];
}

const cards = [
  { label: "Users", value: "—", icon: Users2 },
  { label: "Sessions", value: "—", icon: CalendarClock },
  { label: "Live attendance", value: "—", icon: BadgeCheck },
  { label: "Today", value: "—", icon: Activity },
];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      const response = await fetch("/api/analytics");
      const payload = await response.json();
      if (payload.analytics) {
        setData({
          stats: {
            totalUsers: payload.analytics.totalUsers,
            totalSessions: payload.analytics.totalSessions,
            activeSessions: payload.analytics.activeSessions,
            totalAttendance: payload.analytics.totalAttendance,
            todaysRegistrations: payload.analytics.todaysRegistrations,
          },
          sessions: payload.analytics.recentSessions || [],
        });
      }
      setLoading(false);
    }

    loadDashboard();
  }, []);

  return (
    <AppShell>
      <div className="px-1 py-2 text-white sm:px-2 lg:px-0 lg:py-0">
        <div className="rounded-[32px] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-white/10 bg-white/5 p-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-indigo-300">Command Center</p>
            <h1 className="text-2xl font-semibold">Enterprise dashboard</h1>
          </div>
          <div className="flex items-center gap-3 rounded-full border border-white/10 bg-slate-900/70 px-4 py-2 text-sm text-slate-300">
            <ShieldCheck size={16} className="text-emerald-300" /> Secure session operations
          </div>
        </header>

        <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {cards.map((card, index) => {
            const Icon = card.icon;
            const value = loading
              ? "Loading"
              : index === 0
                ? data?.stats.totalUsers.toString() ?? "0"
                : index === 1
                  ? data?.stats.totalSessions.toString() ?? "0"
                  : index === 2
                    ? data?.stats.totalAttendance.toString() ?? "0"
                    : data?.stats.todaysRegistrations.toString() ?? "0";
            return (
              <article key={card.label} className="rounded-[24px] border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/70 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">{card.label}</p>
                  <div className="rounded-2xl bg-indigo-500/15 p-2 text-indigo-300">
                    <Icon size={16} />
                  </div>
                </div>
                <p className="mt-4 text-3xl font-semibold">{value}</p>
              </article>
            );
          })}
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[28px] border border-white/10 bg-white/5 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Recent sessions</h2>
              <Link href="/sessions" className="text-sm text-indigo-300">Manage all</Link>
            </div>
            <div className="space-y-3">
              {(data?.sessions ?? []).map((session) => (
                <div key={session.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
                  <div>
                    <p className="font-medium">{session.title}</p>
                    <p className="text-sm text-slate-400">{session.venue} • {session.date}</p>
                  </div>
                  <div className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-200">
                    {session.status}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-gradient-to-br from-indigo-600/20 via-slate-900/70 to-cyan-600/10 p-5">
            <p className="text-sm uppercase tracking-[0.3em] text-indigo-300">Quick actions</p>
            <div className="mt-5 space-y-3">
              <Link href="/sessions/create" className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
                <span className="flex items-center gap-2"><QrCode size={16} /> Create session</span>
                <ArrowUpRight size={16} />
              </Link>
              <Link href="/attendance" className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
                <span className="flex items-center gap-2"><LayoutDashboard size={16} /> View attendance</span>
                <ArrowUpRight size={16} />
              </Link>
              <Link href="/settings" className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
                <span className="flex items-center gap-2"><Settings size={16} /> Settings</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </section>
        </div>
      </div>
    </AppShell>
  );
}

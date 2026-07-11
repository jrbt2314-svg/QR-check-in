"use client";

import { Download, FileText, Printer, Sparkles } from "lucide-react";
import { AppShell } from "@/app/components/app-shell";

const summaryCards = [
  { label: "Daily reports", value: "24" },
  { label: "Weekly reports", value: "6" },
  { label: "Monthly reports", value: "2" },
  { label: "Attendance exports", value: "18" },
];

export default function ReportsPage() {
  return (
    <AppShell>
      <main className="px-1 py-2 text-white sm:px-2 lg:px-0 lg:py-0">
        <div className="rounded-[32px] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-white/10 bg-white/5 p-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-indigo-300">Reports</p>
            <h1 className="text-2xl font-semibold">Attendance and operations reporting</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-2 text-sm"><Download size={15} /> Export Excel</button>
            <button className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-2 text-sm"><Printer size={15} /> Print</button>
          </div>
        </header>

        <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <article key={card.label} className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5">
              <p className="text-sm text-slate-400">{card.label}</p>
              <p className="mt-4 text-3xl font-semibold">{card.value}</p>
            </article>
          ))}
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5">
            <div className="mb-4 flex items-center gap-2 text-indigo-300"><Sparkles size={16} /> Recent reports</div>
            <div className="space-y-3">
              {[
                { title: "Daily attendance summary", date: "2026-07-09", type: "PDF" },
                { title: "Weekly adoption report", date: "2026-07-08", type: "Excel" },
                { title: "Session growth overview", date: "2026-07-07", type: "CSV" },
              ].map((item) => (
                <div key={item.title} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-slate-400">{item.date}</p>
                  </div>
                  <div className="rounded-full border border-white/10 bg-slate-950/50 px-3 py-1 text-sm text-slate-300">{item.type}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-gradient-to-br from-indigo-600/20 via-slate-900 to-cyan-600/10 p-5">
            <div className="mb-4 flex items-center gap-2 text-indigo-300"><FileText size={16} /> Export-ready analytics</div>
            <p className="text-sm text-slate-300">Generate attendance, user, session, and organization reports instantly across daily, weekly, and monthly timelines.</p>
            <div className="mt-5 rounded-[24px] border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-300">
              <p className="font-semibold">Key highlights</p>
              <ul className="mt-3 space-y-2 text-slate-400">
                <li>• Registration trend monitoring</li>
                <li>• QR scan analytics</li>
                <li>• Top sessions and active users</li>
              </ul>
            </div>
          </div>
        </section>
        </div>
      </main>
    </AppShell>
  );
}

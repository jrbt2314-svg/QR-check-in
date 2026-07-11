"use client";

import { useEffect, useState } from "react";
import { Download, Printer, Search, Sparkles } from "lucide-react";
import { AppShell } from "@/app/components/app-shell";

interface ParticipantRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  joinedAt: string;
}

export default function AttendancePage() {
  const [participants, setParticipants] = useState<ParticipantRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadAttendance() {
      try {
        const response = await fetch("/api/attendance");
        const payload = await response.json();
        if (!response.ok || !payload.ok) {
          setError(payload.message || "Unable to load attendance.");
          setParticipants([]);
        } else {
          setParticipants(payload.participants || []);
        }
      } catch (err) {
        setError("Unable to load attendance. Please try again later.");
      } finally {
        setLoading(false);
      }
    }
    loadAttendance();
  }, []);

  return (
    <AppShell>
      <div className="px-1 py-2 text-white sm:px-2 lg:px-0 lg:py-0">
        <div className="rounded-[32px] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-white/10 bg-white/5 p-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-indigo-300">Attendance</p>
            <h1 className="text-2xl font-semibold">Live attendance control</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-2 text-sm"><Download size={15} /> Export CSV</button>
            <button className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-2 text-sm"><Printer size={15} /> Print</button>
          </div>
        </header>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-[24px] border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-300"><Search size={15} /> Search participants</div>
          <div className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">Live counter: {participants.length}</div>
        </div>

        <div className="mt-6 overflow-hidden rounded-[24px] border border-white/10 bg-slate-900/70">
          {loading ? (
            <div className="p-6 text-sm text-slate-400">Loading attendance...</div>
          ) : error ? (
            <div className="p-6 text-sm text-rose-200">{error}</div>
          ) : participants.length === 0 ? (
            <div className="p-6 text-sm text-slate-400">No participants registered yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-white/5 text-slate-300">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">College</th>
                    <th className="px-4 py-3">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.map((participant) => (
                    <tr key={participant.id} className="border-t border-white/10 bg-slate-950/40">
                      <td className="px-4 py-3">{participant.name}</td>
                      <td className="px-4 py-3">{participant.email || "—"}</td>
                      <td className="px-4 py-3">{participant.phone}</td>
                      <td className="px-4 py-3">{participant.college}</td>
                      <td className="px-4 py-3">{new Date(participant.joinedAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        </div>
      </div>
    </AppShell>
  );
}

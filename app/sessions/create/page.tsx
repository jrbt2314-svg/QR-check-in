"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CalendarDays, MapPin, Sparkles, Users } from "lucide-react";

export default function CreateSessionPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "Executive Growth Summit",
    description: "A leadership roundtable for innovation leaders",
    venue: "North Hall, Tower A",
    date: "2026-07-15",
    time: "10:00",
    category: "Leadership",
    maxParticipants: "180",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const response = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      setMessage(data.message || "Session creation failed");
      setLoading(false);
      return;
    }

    router.push(`/sessions/success?sessionId=${data.session.id}`);
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="glow-orb glow-orb-1" />
        <div className="glow-orb glow-orb-2" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="panel-glow mx-auto max-w-6xl rounded-[32px] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8"
      >
        <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-sm text-slate-300">
          <ArrowLeft size={16} /> Back
        </button>
        <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.08, duration: 0.45 }}
            className="rounded-[28px] border border-white/10 bg-gradient-to-br from-indigo-600/25 via-slate-900 to-slate-950 p-6"
          >
            <div className="mb-4 inline-flex rounded-2xl bg-indigo-500/15 p-3 text-indigo-300">
              <Sparkles size={18} />
            </div>
            <h1 className="text-3xl font-semibold">Create a new session</h1>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Configure the event details, generate a join token, and produce a QR-based check-in experience in one streamlined flow.
            </p>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.45 }}
            onSubmit={handleSubmit}
            className="space-y-4 rounded-[28px] border border-white/10 bg-slate-900/70 p-6"
          >
            <label className="block text-sm text-slate-300">
              <span className="mb-2 block">Session title</span>
              <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none" required />
            </label>
            <label className="block text-sm text-slate-300">
              <span className="mb-2 block">Description</span>
              <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="min-h-24 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none" required />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm text-slate-300">
                <span className="mb-2 flex items-center gap-2"><MapPin size={15} /> Venue</span>
                <input value={form.venue} onChange={(event) => setForm({ ...form, venue: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none" required />
              </label>
              <label className="block text-sm text-slate-300">
                <span className="mb-2 flex items-center gap-2"><CalendarDays size={15} /> Date</span>
                <input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none" required />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm text-slate-300">
                <span className="mb-2 block">Time</span>
                <input type="time" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none" required />
              </label>
              <label className="block text-sm text-slate-300">
                <span className="mb-2 flex items-center gap-2"><Users size={15} /> Max participants</span>
                <input type="number" value={form.maxParticipants} onChange={(event) => setForm({ ...form, maxParticipants: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none" required />
              </label>
            </div>
            <label className="block text-sm text-slate-300">
              <span className="mb-2 block">Category</span>
              <input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none" required />
            </label>
            {message ? <p className="text-sm text-rose-300">{message}</p> : null}
            <button type="submit" disabled={loading} className="w-full rounded-full bg-indigo-500 px-4 py-3 font-medium text-white transition hover:bg-indigo-400 disabled:opacity-70">
              {loading ? "Creating session..." : "Create session"}
            </button>
          </motion.form>
        </div>
      </motion.div>
    </main>
  );
}

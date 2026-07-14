"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, QrCode, ShieldCheck, Sparkles, TrendingUp, Users } from "lucide-react";

const features = [
  {
    title: "Instant QR check-in",
    description: "Guests join without accounts and appear in live attendance instantly.",
    icon: QrCode,
  },
  {
    title: "Secure admin portal",
    description: "Role-based administration with audit visibility and policy controls.",
    icon: ShieldCheck,
  },
  {
    title: "Elegant analytics",
    description: "Monitor sessions, growth, and participation trends in one place.",
    icon: Sparkles,
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="glow-orb glow-orb-1" />
        <div className="glow-orb glow-orb-2" />
        <div className="glow-orb glow-orb-3" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="glass-card mx-auto flex max-w-7xl flex-col gap-6 rounded-[32px] border border-white/10 p-6 sm:p-8 lg:p-10"
      >
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-slate-950/70 px-5 py-5 shadow-[0_20px_45px_rgba(0,0,0,0.18)]">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-sky-300/80">Northstar Enterprise</p>
            <h1 className="text-xl font-semibold text-white">QR Session Command Center</h1>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-4 py-2 text-sm font-medium text-sky-100 transition hover:bg-sky-500/20"
          >
            Login <ArrowRight size={16} />
          </Link>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="glass-card panel-glow rounded-[28px] p-8 sm:p-10"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-500/10 px-3 py-1 text-sm text-sky-200">
              <Sparkles size={14} />
              Premium event operations at enterprise scale
            </div>
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Turn every event into a beautifully managed, QR-powered turnout experience.
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-slate-300">
              Create sessions, capture attendance, empower guests to join instantly, and give your team a command center for analytics, health, and administration.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="rounded-full bg-gradient-to-r from-sky-400 to-violet-500 px-5 py-3 font-medium text-white shadow-lg shadow-sky-500/20 transition hover:opacity-95"
              >
                Sign up
              </Link>
              <Link
                href="/sessions"
                className="rounded-full border border-white/15 px-5 py-3 font-medium text-slate-200 transition hover:bg-white/10"
              >
                Explore sessions
              </Link>
            </div>
            <div className="mt-4 text-sm text-slate-400">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-sky-200 hover:text-sky-100">
                Log in
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12, duration: 0.5 }}
            className="glass-card panel-glow rounded-[28px] p-8"
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-2xl bg-sky-500/10 p-3 text-sky-300">
                <Users size={20} />
              </div>
              <div>
                <p className="text-sm text-slate-400">Live capabilities</p>
                <p className="text-lg font-semibold text-white">Everything in one flow</p>
              </div>
            </div>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="rounded-2xl border border-white/10 bg-white/5 p-3">Host-led session creation with QR and join-link generation</li>
              <li className="rounded-2xl border border-white/10 bg-white/5 p-3">Guest registration with validation and duplicate protection</li>
              <li className="rounded-2xl border border-white/10 bg-white/5 p-3">Admin analytics, settings, database, and backup modules</li>
            </ul>
            <div className="mt-4 rounded-[20px] border border-cyan-400/20 bg-cyan-500/10 p-3 text-sm text-cyan-100">
              <div className="flex items-center gap-2">
                <TrendingUp size={15} />
                Live attendance and operational insights are always one click away.
              </div>
            </div>
          </motion.div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.title}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.13 + index * 0.08, duration: 0.35 }}
                whileHover={{ y: -6, scale: 1.01 }}
                className="panel-sheen rounded-[24px] border border-white/10 bg-slate-950/55 p-5"
              >
                <div className="mb-4 inline-flex rounded-2xl bg-white/10 p-3 text-sky-300">
                  <Icon size={18} />
                </div>
                <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{feature.description}</p>
              </motion.article>
            );
          })}
        </section>
      </motion.div>
    </main>
  );
}

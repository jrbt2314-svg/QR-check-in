"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, KeyRound, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("9876543210");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  async function requestOtp() {
    setError("");
    const response = await fetch("/api/auth/otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      setError(data.message || "Unable to send OTP");
      return;
    }
    setOtpSent(true);
    setOtp("123456");
    setError("");
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, otp }),
    });

    const data = await response.json();
    if (!response.ok || !data.ok) {
      setError(data.message || "Unable to sign you in.");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 text-white">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="glow-orb glow-orb-1" />
        <div className="glow-orb glow-orb-2" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="panel-glow w-full max-w-4xl overflow-hidden rounded-[28px] border border-sky-300/20 bg-slate-950/70 shadow-2xl shadow-black/40 backdrop-blur-xl"
      >
        <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.45 }}
            className="rounded-[24px] border border-sky-300/20 bg-gradient-to-br from-indigo-600/15 via-slate-900 to-slate-950 p-6 sm:p-8"
          >
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-300">
              <ArrowLeft size={16} /> Back home
            </Link>
            <div className="mt-8 rounded-[22px] border border-sky-300/15 bg-white/10 p-5">
              <div className="mb-3 inline-flex rounded-xl bg-indigo-500/15 p-2.5 text-indigo-300">
                <ShieldCheck size={18} />
              </div>
              <h1 className="text-2xl font-semibold">Sign in to your workspace</h1>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Enter your mobile number and development OTP to access the command center. New accounts are created automatically when you sign in.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12, duration: 0.45 }}
            className="rounded-[24px] border border-sky-300/15 bg-slate-950/90 p-6 sm:p-8"
          >
            <div className="mb-5">
              <p className="text-[11px] uppercase tracking-[0.35em] text-indigo-300">Secure access</p>
              <h2 className="mt-1 text-2xl font-semibold">Welcome back</h2>
              <p className="mt-1 text-sm text-slate-400">Fast sign-in for hosts and admins.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <label className="block text-sm text-slate-300">
                <span className="mb-1.5 block">Mobile number</span>
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="w-full rounded-2xl border border-sky-300/15 bg-slate-900/70 px-3 py-2.5 text-sm outline-none ring-0"
                  placeholder="9876543210"
                  required
                />
              </label>
              <label className="block text-sm text-slate-300">
                <span className="mb-1.5 block">OTP</span>
                <div className="flex items-center gap-2 rounded-2xl border border-sky-300/15 bg-slate-900/70 px-3 py-2.5">
                  <KeyRound size={15} className="text-indigo-300" />
                  <input
                    value={otp}
                    onChange={(event) => setOtp(event.target.value)}
                    className="w-full bg-transparent text-sm outline-none"
                    placeholder="Enter OTP"
                    required
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">Demo OTP: <span className="font-semibold text-slate-200">123456</span></p>
              </label>
              {error ? <p className="text-sm text-rose-300">{error}</p> : null}
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={requestOtp}
                  className="w-full rounded-full border border-indigo-400/30 px-4 py-2.5 text-sm font-medium text-indigo-200 transition hover:bg-indigo-500/10"
                >
                  {otpSent ? "Resend OTP" : "Send OTP"}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-full bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? "Logging in..." : "Login"}
                </button>
              </div>
            </form>

            <p className="mt-4 text-sm text-slate-400">
              Demo access: 9876543210 / 123456. Admin access uses 9999999999 / 123456.
            </p>
            <p className="mt-4 text-sm text-slate-300">
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="font-semibold text-indigo-300 transition hover:text-indigo-200">
                Create one now
              </Link>
            </p>
          </motion.div>
        </div>
      </motion.div>
    </main>
  );
}

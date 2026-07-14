"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, User, Mail, Lock, MapPin, Phone } from "lucide-react";

export default function SignupPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [address, setAddress] = useState("");
  const [stateValue, setStateValue] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 text-white">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="glow-orb glow-orb-1" />
        <div className="glow-orb glow-orb-2" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="panel-glow panel-animated-outline w-full max-w-3xl overflow-hidden bg-slate-950/80 shadow-2xl shadow-black/40 backdrop-blur-xl"
      >
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[0.95fr_0.8fr]">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.45 }}
            className="rounded-[24px] border border-sky-300/20 bg-gradient-to-br from-slate-900/95 to-slate-950/90 p-6"
          >
            <Link href="/login" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">
              <ArrowLeft size={16} /> Back to sign in
            </Link>
            <div className="mt-8 rounded-[22px] border border-sky-300/15 bg-white/5 p-5">
              <div className="mb-3 inline-flex items-center gap-2 rounded-xl bg-indigo-500/15 p-2.5 text-indigo-300">
                <CheckCircle2 size={18} />
                <span className="text-sm font-medium">New account flow</span>
              </div>
              <h1 className="text-2xl font-semibold">Create your account</h1>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Fill in the details below to set up your profile and continue to the QR command center.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12, duration: 0.45 }}
            className="rounded-[24px] border border-sky-300/15 bg-slate-950/90 p-6"
          >
            {submitted ? (
              <div className="rounded-3xl border border-emerald-400/20 bg-emerald-500/10 p-6 text-emerald-100">
                <h2 className="text-xl font-semibold">Account created</h2>
                <p className="mt-2 text-sm text-slate-300">Your information is ready. You can now continue to the dashboard.</p>
                <Link
                  href="/dashboard"
                  className="mt-5 inline-flex rounded-full bg-emerald-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-400"
                >
                  Go to dashboard
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-slate-300">
                    <span className="mb-1.5 block">First name</span>
                    <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-2.5">
                      <User size={16} className="text-indigo-300" />
                      <input
                        value={firstName}
                        onChange={(event) => setFirstName(event.target.value)}
                        className="w-full bg-transparent text-sm outline-none"
                        placeholder="First name"
                        required
                      />
                    </div>
                  </label>
                  <label className="block text-sm text-slate-300">
                    <span className="mb-1.5 block">Last name</span>
                    <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-2.5">
                      <User size={16} className="text-indigo-300" />
                      <input
                        value={lastName}
                        onChange={(event) => setLastName(event.target.value)}
                        className="w-full bg-transparent text-sm outline-none"
                        placeholder="Last name"
                        required
                      />
                    </div>
                  </label>
                </div>

                <label className="block text-sm text-slate-300">
                  <span className="mb-1.5 block">Email address</span>
                  <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-2.5">
                    <Mail size={16} className="text-indigo-300" />
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="w-full bg-transparent text-sm outline-none"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </label>

                <label className="block text-sm text-slate-300">
                  <span className="mb-1.5 block">Password</span>
                  <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-2.5">
                    <Lock size={16} className="text-indigo-300" />
                    <input
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="w-full bg-transparent text-sm outline-none"
                      placeholder="Enter a strong password"
                      required
                    />
                  </div>
                </label>

                <label className="block text-sm text-slate-300">
                  <span className="mb-1.5 block">Address</span>
                  <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-2.5">
                    <MapPin size={16} className="text-indigo-300" />
                    <input
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      className="w-full bg-transparent text-sm outline-none"
                      placeholder="Street, city, zip"
                      required
                    />
                  </div>
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-slate-300">
                    <span className="mb-1.5 block">State</span>
                    <input
                      value={stateValue}
                      onChange={(event) => setStateValue(event.target.value)}
                      className="w-full rounded-2xl border border-sky-300/15 bg-slate-900/70 px-3 py-2.5 text-sm outline-none"
                      placeholder="State"
                      required
                    />
                  </label>
                  <label className="block text-sm text-slate-300">
                    <span className="mb-1.5 block">Phone number</span>
                    <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-2.5">
                      <Phone size={16} className="text-indigo-300" />
                      <input
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        className="w-full bg-transparent text-sm outline-none"
                        placeholder="9876543210"
                        required
                      />
                    </div>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-400"
                >
                  Create account
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </motion.div>
    </main>
  );
}

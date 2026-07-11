"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Sparkles } from "lucide-react";

interface SessionInfo {
  id: string;
  title: string;
  description: string;
  venue?: string;
  date?: string;
  time?: string;
  host?: { name: string };
  status: string;
  expiresAt?: string;
  joinUrl: string;
  qrUrl: string;
  googleFormUrl?: string;
}

function getGoogleFormLink(templateUrl: string, session: SessionInfo, token: string) {
  if (!templateUrl) return "";
  let url = templateUrl;
  url = url.replace(/{title}/gi, encodeURIComponent(session.title || ""));
  url = url.replace(/{host}/gi, encodeURIComponent(session.host?.name || ""));
  url = url.replace(/{date}/gi, encodeURIComponent(session.date || ""));
  url = url.replace(/{venue}/gi, encodeURIComponent(session.venue || ""));
  url = url.replace(/{time}/gi, encodeURIComponent(session.time || ""));
  url = url.replace(/{token}/gi, encodeURIComponent(token || ""));
  return url;
}

const topicOptions = [
  "Artificial Intelligence",
  "Machine Learning",
  "Cloud Computing",
  "DevOps",
  "Cyber Security",
  "Full Stack Development",
  "Data Science",
  "React / Next.js",
];

const futureInterestOptions = [
  "Generative AI",
  "Cyber Security",
  "Cloud Architecture",
  "Data Engineering",
  "Product Strategy",
  "Leadership",
];

const sessionModeOptions = ["Online", "Offline", "Hybrid"];
const timePreferenceOptions = ["Morning", "Afternoon", "Evening", "Weekend"];
const languageOptions = ["English", "Tamil", "Hindi", "Other"];
const notificationOptions = ["Email", "SMS", "WhatsApp", "No preference"];

const initialForm = {
  email: "",
  username: "",
  registerNumber: "",
  department: "",
  academicYear: "",
  participantRole: "",
  q1: "",
  q2: "",
  q3: "",
  q4: "",
  recommend: "",
  difficultyLevel: "",
  favoritePart: "",
  suggestions: "",
  npsScore: "",
  qrExperience: "",
  certificateExperience: "",
  learningOutcomes: "",
  selectedTopics: [] as string[],
  futureInterests: [] as string[],
  preferredSessionMode: "",
  preferredTime: "",
  preferredLanguage: "",
  notificationPreference: "",
  comments: "",
};

export default function JoinSessionPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token ?? "";
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadSession() {
      try {
        const response = await fetch(`/api/join/${token}`);
        const text = await response.text();
        let payload: { ok?: boolean; message?: string; session?: SessionInfo } = {};

        try {
          payload = text ? JSON.parse(text) : {};
        } catch {
          setMessage("Unable to load session. The server response was invalid.");
          return;
        }

        if (!response.ok || !payload.ok) {
          setMessage(payload.message || "Session not found");
          return;
        }

        setSession(payload.session || null);
      } catch {
        setMessage("Unable to load session. Please try again later.");
      }
    }
    if (token) loadSession();
  }, [token]);

  const isExpired = useMemo(() => {
    if (!session?.expiresAt) return false;
    return new Date() > new Date(session.expiresAt);
  }, [session]);

  function toggleInterest(topic: string, field: "futureInterests" | "selectedTopics") {
    setForm((current) => {
      const selectedValues = Array.isArray(current[field]) ? (current[field] as string[]) : [];
      const hasTopic = selectedValues.includes(topic);
      return {
        ...current,
        [field]: hasTopic ? selectedValues.filter((item) => item !== topic) : [...selectedValues, topic],
      } as typeof current;
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (
      !form.q1 ||
      !form.q2 ||
      !form.q3 ||
      !form.q4 ||
      !form.recommend ||
      !form.difficultyLevel ||
      !form.npsScore ||
      !form.qrExperience ||
      !form.certificateExperience ||
      !form.preferredSessionMode ||
      !form.preferredTime ||
      !form.preferredLanguage ||
      !form.notificationPreference
    ) {
      setError("Please complete all required feedback items before submitting.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/join/${token}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          joinToken: token,
          email: form.email,
          username: form.username,
          registerNumber: form.registerNumber,
          department: form.department,
          academicYear: form.academicYear,
          participantRole: form.participantRole,
          overallRating: form.q1,
          contentRelevance: form.q2,
          followUpInterest: form.q3,
          recommend: form.recommend,
          difficultyLevel: form.difficultyLevel,
          favoritePart: form.favoritePart,
          suggestions: form.suggestions,
          npsScore: form.npsScore,
          qrExperience: form.qrExperience,
          certificateExperience: form.certificateExperience,
          learningOutcomes: form.learningOutcomes,
          selectedTopics: form.selectedTopics,
          futureInterests: form.futureInterests,
          preferredSessionMode: form.preferredSessionMode,
          preferredTime: form.preferredTime,
          preferredLanguage: form.preferredLanguage,
          notificationPreference: form.notificationPreference,
          comments: form.comments,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(payload.message || "Unable to submit feedback. Please try again later.");
        return;
      }

      setSuccess(true);
    } catch {
      setError("Unable to submit feedback. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  if (message) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-10 text-white">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-3xl rounded-[32px] border border-rose-400/20 bg-rose-500/10 p-8 text-center shadow-2xl shadow-black/30 backdrop-blur-xl"
        >
          <h1 className="text-3xl font-semibold">{message}</h1>
          <p className="mt-3 text-slate-300">Please verify the join link or contact the host.</p>
        </motion.div>
      </main>
    );
  }

  if (!session) {
    return <div className="min-h-screen px-4 py-10 text-white">Loading session...</div>;
  }

  if (session.status?.toLowerCase() !== "active" || isExpired) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-10 text-white">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-3xl rounded-[32px] border border-amber-400/20 bg-amber-500/10 p-8 text-center shadow-2xl shadow-black/30 backdrop-blur-xl"
        >
          <h1 className="text-3xl font-semibold">Session unavailable</h1>
          <p className="mt-3 text-slate-300">This session is no longer active or has expired.</p>
        </motion.div>
      </main>
    );
  }

  if (success) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-10 text-white">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-3xl rounded-[32px] border border-emerald-400/20 bg-emerald-500/10 p-8 text-center shadow-2xl shadow-black/30 backdrop-blur-xl"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-200">
            <CheckCircle2 size={32} />
          </div>
          <h1 className="mt-5 text-3xl font-semibold">Feedback submitted</h1>
          <p className="mt-3 text-slate-300">Thanks for sharing your feedback. We appreciate your response.</p>
        </motion.div>
      </main>
    );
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
        className="panel-glow mx-auto max-w-5xl rounded-[32px] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8"
      >
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.08, duration: 0.45 }}
            className="rounded-[28px] border border-white/10 bg-gradient-to-br from-indigo-600/20 via-slate-900 to-cyan-600/10 p-6"
          >
            <div className="inline-flex rounded-2xl bg-indigo-500/15 p-3 text-indigo-300">
              <Sparkles size={18} />
            </div>
            <h1 className="mt-4 text-3xl font-semibold">Session feedback for {session.title}</h1>
            <p className="mt-2 text-sm text-slate-300">Share your impressions of this session and help us plan future events.</p>
            <div className="mt-6 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">Host: {session.host?.name ?? "Event host"}</div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">Venue: {session.venue || "Online"}</div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">Date: {session.date}</div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">Time: {session.time}</div>
            </div>
            {session.googleFormUrl && (
              <div className="mt-6 rounded-[24px] border border-indigo-400/20 bg-indigo-500/10 p-4 text-center shadow-lg">
                <p className="text-sm font-semibold text-white">Pre-Booking & Feedback</p>
                <p className="mt-1 text-xs text-slate-300">Pre-book your seat or provide official feedback on Google Forms.</p>
                <a
                  href={getGoogleFormLink(session.googleFormUrl, session, token)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-400"
                >
                  <Sparkles size={14} /> Pre-Book via Google Form
                </a>
              </div>
            )}
            <div className="mt-6 rounded-[24px] border border-white/10 bg-slate-950/80 p-4">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Session summary</p>
              <p className="mt-3 text-sm text-slate-300">{session.description}</p>
            </div>
            <div className="mt-6 rounded-[24px] border border-white/10 bg-slate-950/80 p-4">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Future planning</p>
              <p className="mt-3 text-sm text-slate-300">This form collects feedback to shape future workshops, follow-up sessions, and advanced topic planning.</p>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">Next session focus: advanced strategy and hands-on labs</div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">Future format: panel discussion, case study review, and interactive breakout groups</div>
              </div>
            </div>
            <div className="mt-6 rounded-[24px] border border-white/10 bg-slate-950/80 p-4">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Premium feedback and engagement platform</p>
              <p className="mt-3 text-sm text-slate-300">This feedback experience is designed as a premium enterprise-grade platform with thoughtful UX, analytics, and future session booking.</p>
              <ul className="mt-4 space-y-2 text-sm text-slate-300">
                <li className="rounded-2xl border border-white/10 bg-white/5 p-3">Collect attendee details, session experience, learning outcomes, trainer feedback, and future interests.</li>
                <li className="rounded-2xl border border-white/10 bg-white/5 p-3">Support intelligent recommendations, session booking, analytics, and a modern animated experience.</li>
                <li className="rounded-2xl border border-white/10 bg-white/5 p-3">Include smooth page transitions, progress indicators, glassmorphism, dark mode, and responsive layouts.</li>
                <li className="rounded-2xl border border-white/10 bg-white/5 p-3">Enable future session discovery, booking confirmation, QR generation, certificates, and community engagement.</li>
              </ul>
            </div>
            <div className="mt-6 rounded-[24px] border border-white/10 bg-slate-950/80 p-4">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Future session details</p>
              <p className="mt-3 text-sm text-slate-300">Planned follow-up content will include deeper industry insights, participant Q&A, and practical action plans.</p>
              <ul className="mt-4 space-y-2 text-sm text-slate-300">
                <li className="rounded-2xl border border-white/10 bg-white/5 p-3">Next session scope: advanced strategy, trend analysis, and real-world examples.</li>
                <li className="rounded-2xl border border-white/10 bg-white/5 p-3">Format: interactive workshop with breakout labs and peer discussion.</li>
                <li className="rounded-2xl border border-white/10 bg-white/5 p-3">Goal: capture your input to make the next session even more practical.</li>
              </ul>
            </div>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.45 }}
            onSubmit={handleSubmit}
            className="space-y-4 rounded-[28px] border border-white/10 bg-slate-900/70 p-6"
          >
            <div className="space-y-4 text-sm text-slate-300">
              <div>
                <p className="mb-2 font-semibold text-white">Participant information</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={form.username}
                    onChange={(event) => setForm({ ...form, username: event.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none"
                    placeholder="Name or username (optional)"
                  />
                  <input
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none"
                    placeholder="Email address (optional)"
                    type="email"
                  />
                </div>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">Participant role</p>
                <select value={form.participantRole} onChange={(event) => setForm({ ...form, participantRole: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select your role</option>
                  <option value="student">Student</option>
                  <option value="professional">Working professional</option>
                  <option value="faculty">Faculty</option>
                  <option value="job-seeker">Job seeker</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">Student details</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={form.registerNumber}
                    onChange={(event) => setForm({ ...form, registerNumber: event.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none"
                    placeholder="Register number"
                  />
                  <input
                    value={form.department}
                    onChange={(event) => setForm({ ...form, department: event.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none"
                    placeholder="Department"
                  />
                  <input
                    value={form.academicYear}
                    onChange={(event) => setForm({ ...form, academicYear: event.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none"
                    placeholder="Academic year"
                  />
                </div>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">Overall session rating</p>
                <select value={form.q1} onChange={(event) => setForm({ ...form, q1: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select rating</option>
                  <option value="5">Excellent</option>
                  <option value="4">Very good</option>
                  <option value="3">Good</option>
                  <option value="2">Fair</option>
                  <option value="1">Poor</option>
                </select>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">How relevant was the session content?</p>
                <select value={form.q2} onChange={(event) => setForm({ ...form, q2: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select relevance</option>
                  <option value="very-relevant">Very relevant</option>
                  <option value="relevant">Relevant</option>
                  <option value="somewhat-relevant">Somewhat relevant</option>
                  <option value="not-relevant">Not relevant</option>
                </select>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">Would you attend a follow-up session?</p>
                <select value={form.q3} onChange={(event) => setForm({ ...form, q3: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select an option</option>
                  <option value="definitely">Definitely</option>
                  <option value="probably">Probably</option>
                  <option value="maybe">Maybe</option>
                  <option value="unlikely">Unlikely</option>
                </select>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">Which future topic interests you most?</p>
                <select value={form.q4} onChange={(event) => setForm({ ...form, q4: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select a topic</option>
                  <option value="advanced-strategy">Advanced strategy</option>
                  <option value="hands-on-labs">Hands-on labs</option>
                  <option value="case-studies">Case studies</option>
                  <option value="panel-discussions">Panel discussions</option>
                </select>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">How difficult was the session?</p>
                <select value={form.difficultyLevel} onChange={(event) => setForm({ ...form, difficultyLevel: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select difficulty</option>
                  <option value="easy">Easy</option>
                  <option value="moderate">Moderate</option>
                  <option value="challenging">Challenging</option>
                </select>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">Which topics were most useful?</p>
                <div className="grid gap-2">
                  {topicOptions.map((topic) => {
                    const checked = Array.isArray(form.selectedTopics) && form.selectedTopics.includes(topic);
                    return (
                      <label key={topic} className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-300 hover:border-indigo-500/40">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleInterest(topic, "selectedTopics")}
                          className="h-4 w-4 rounded border-white/20 bg-slate-950 text-indigo-500"
                        />
                        {topic}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block font-semibold text-white">What part of the session did you find most valuable?</span>
                  <textarea value={form.favoritePart} onChange={(event) => setForm({ ...form, favoritePart: event.target.value })} rows={3} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none" placeholder="Share the most valuable part of the session"></textarea>
                </label>
              </div>

              <div>
                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block font-semibold text-white">Suggestions for future sessions</span>
                  <textarea value={form.suggestions} onChange={(event) => setForm({ ...form, suggestions: event.target.value })} rows={3} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none" placeholder="Your suggestions help us improve"></textarea>
                </label>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">Would you recommend this session?</p>
                <select value={form.recommend} onChange={(event) => setForm({ ...form, recommend: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select an option</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">How likely are you to recommend this session?</p>
                <select value={form.npsScore} onChange={(event) => setForm({ ...form, npsScore: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select score</option>
                  <option value="10">10 - Extremely likely</option>
                  <option value="9">9</option>
                  <option value="8">8</option>
                  <option value="7">7</option>
                  <option value="6">6</option>
                  <option value="5">5</option>
                  <option value="4">4</option>
                  <option value="3">3</option>
                  <option value="2">2</option>
                  <option value="1">1</option>
                  <option value="0">0 - Not at all likely</option>
                </select>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">How was your QR experience?</p>
                <select value={form.qrExperience} onChange={(event) => setForm({ ...form, qrExperience: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select an option</option>
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="average">Average</option>
                  <option value="poor">Poor</option>
                </select>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">How was your certificate experience?</p>
                <select value={form.certificateExperience} onChange={(event) => setForm({ ...form, certificateExperience: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select an option</option>
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="average">Average</option>
                  <option value="poor">Poor</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block font-semibold text-white">What learning outcomes did you gain?</span>
                  <textarea value={form.learningOutcomes} onChange={(event) => setForm({ ...form, learningOutcomes: event.target.value })} rows={3} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none" placeholder="Describe the practical outcomes you gained"></textarea>
                </label>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">Which future topics interest you most?</p>
                <div className="grid gap-2">
                  {futureInterestOptions.map((topic) => {
                    const checked = Array.isArray(form.futureInterests) && form.futureInterests.includes(topic);
                    return (
                      <label key={topic} className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-300 hover:border-indigo-500/40">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleInterest(topic, "futureInterests")}
                          className="h-4 w-4 rounded border-white/20 bg-slate-950 text-indigo-500"
                        />
                        {topic}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">Preferred session mode</p>
                <select value={form.preferredSessionMode} onChange={(event) => setForm({ ...form, preferredSessionMode: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select a mode</option>
                  {sessionModeOptions.map((mode) => (
                    <option key={mode} value={mode.toLowerCase()}>{mode}</option>
                  ))}
                </select>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">Preferred time</p>
                <select value={form.preferredTime} onChange={(event) => setForm({ ...form, preferredTime: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select a preference</option>
                  {timePreferenceOptions.map((time) => (
                    <option key={time} value={time.toLowerCase()}>{time}</option>
                  ))}
                </select>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">Preferred language</p>
                <select value={form.preferredLanguage} onChange={(event) => setForm({ ...form, preferredLanguage: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select a language</option>
                  {languageOptions.map((language) => (
                    <option key={language} value={language.toLowerCase()}>{language}</option>
                  ))}
                </select>
              </div>

              <div>
                <p className="mb-2 font-semibold text-white">Preferred notification method</p>
                <select value={form.notificationPreference} onChange={(event) => setForm({ ...form, notificationPreference: event.target.value })} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none">
                  <option value="">Select an option</option>
                  {notificationOptions.map((option) => (
                    <option key={option} value={option.toLowerCase()}>{option}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block font-semibold text-white">Additional feedback or future planning ideas</span>
                  <textarea value={form.comments} onChange={(event) => setForm({ ...form, comments: event.target.value })} rows={4} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none" placeholder="Optional comments"></textarea>
                </label>
              </div>
            </div>
            {error ? <p className="text-sm text-rose-300">{error}</p> : null}
            <button type="submit" disabled={loading} className="w-full rounded-full bg-indigo-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:opacity-70">
              {loading ? "Submitting..." : "Submit feedback"}
            </button>
          </motion.form>
        </div>
      </motion.div>
    </main>
  );
}

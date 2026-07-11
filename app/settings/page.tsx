"use client";

import { useEffect, useState } from "react";
import { Settings2, Sparkles } from "lucide-react";
import { AppShell } from "@/app/components/app-shell";

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    appName: "QR Session Command Center",
    organization: "Northstar Enterprise",
    theme: "Midnight Glow",
    timezone: "UTC",
    maintenanceMode: false,
    googleFormUrl: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch("/api/settings");
        if (response.ok) {
          const data = await response.json();
          if (data.settings) {
            setSettings({
              appName: data.settings.appName || "",
              organization: data.settings.organization || "",
              theme: data.settings.theme || "",
              timezone: data.settings.timezone || "",
              maintenanceMode: !!data.settings.maintenanceMode,
              googleFormUrl: data.settings.googleFormUrl || "",
            });
          }
        } else {
          const data = await response.json();
          setError(data.message || "Failed to load settings from server. Make sure you are logged in as admin.");
        }
      } catch {
        setError("Failed to connect to the settings service.");
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setSuccess(false);
    setError("");

    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setError(data.message || "Failed to save settings.");
      } else {
        setSuccess(true);
      }
    } catch {
      setError("An error occurred while saving the configuration.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <main className="px-1 py-2 text-white sm:px-2 lg:px-0 lg:py-0">
        <div className="rounded-[32px] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
          <header className="rounded-[24px] border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-2 text-indigo-300">
              <Settings2 size={18} /> Enterprise settings
            </div>
            <h1 className="mt-2 text-2xl font-semibold">Global configuration</h1>
          </header>

          <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[28px] border border-white/10 bg-gradient-to-br from-indigo-600/20 via-slate-900 to-slate-950 p-6">
              <div className="mb-4 inline-flex rounded-2xl bg-indigo-500/15 p-3 text-indigo-300">
                <Sparkles size={18} />
              </div>
              <h2 className="text-xl font-semibold">System controls</h2>
              <p className="mt-3 text-sm text-slate-300">
                Configure branding, organization, timezone, and maintenance mode from a single secure control panel. You can also define a Google Form URL template for users to pre-book sessions.
              </p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center p-8 text-slate-300">Loading settings...</div>
            ) : (
              <form onSubmit={handleSave} className="space-y-4 rounded-[28px] border border-white/10 bg-slate-900/70 p-6">
                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block">Application name</span>
                  <input
                    value={settings.appName}
                    onChange={(event) => setSettings({ ...settings, appName: event.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none"
                    required
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block">Organization</span>
                  <input
                    value={settings.organization}
                    onChange={(event) => setSettings({ ...settings, organization: event.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none"
                    required
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block">Theme</span>
                  <input
                    value={settings.theme}
                    onChange={(event) => setSettings({ ...settings, theme: event.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none"
                    required
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block">Timezone</span>
                  <input
                    value={settings.timezone}
                    onChange={(event) => setSettings({ ...settings, timezone: event.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none"
                    required
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  <span className="mb-2 block">Google Form URL Template (Prefilled)</span>
                  <input
                    value={settings.googleFormUrl}
                    onChange={(event) => setSettings({ ...settings, googleFormUrl: event.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none"
                    placeholder="https://docs.google.com/forms/d/.../viewform?entry.123={title}&entry.456={host}"
                  />
                  <span className="mt-1 block text-xs text-slate-400">
                    Use placeholders: <code>{"{title}"}</code>, <code>{"{host}"}</code>, <code>{"{date}"}</code>, <code>{"{venue}"}</code>, <code>{"{time}"}</code>, <code>{"{token}"}</code> to dynamically substitute session information.
                  </span>
                </label>
                <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={() => setSettings({ ...settings, maintenanceMode: !settings.maintenanceMode })}
                  />{" "}
                  Maintenance mode
                </label>

                {success && <p className="text-sm text-emerald-400 font-medium">Settings saved successfully!</p>}
                {error && <p className="text-sm text-rose-400 font-medium">{error}</p>}

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-full bg-indigo-500 px-4 py-3 font-medium text-white transition hover:bg-indigo-400 disabled:opacity-75"
                >
                  {saving ? "Saving..." : "Save settings"}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </AppShell>
  );
}

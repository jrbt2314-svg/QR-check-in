"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  LayoutDashboard,
  LogOut,
  QrCode,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/sessions", label: "Sessions", icon: QrCode },
  { href: "/attendance", label: "Attendance", icon: Users },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
  { href: "/login", label: "Logout", icon: LogOut },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-transparent text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-3 py-3 lg:flex-row lg:px-4 lg:py-4">
        <motion.aside
          initial={{ opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="panel-glow w-full rounded-[24px] border border-white/10 bg-slate-950/80 p-3 shadow-2xl shadow-black/30 backdrop-blur-xl lg:sticky lg:top-4 lg:w-64 lg:self-start"
        >
          <div className="mb-4 rounded-[20px] border border-white/10 bg-gradient-to-br from-indigo-600/25 via-slate-900 to-slate-950 p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300">
                <QrCode size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-indigo-300">i45g</p>
                <p className="truncate text-sm font-semibold text-white">QR Command Center</p>
                <p className="text-[11px] text-slate-400">Host, check-in, report</p>
              </div>
            </div>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <motion.div key={item.href} whileHover={{ x: 3, scale: 1.01 }}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.92rem] transition ${
                      active ? "bg-indigo-500/20 text-white" : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <Icon size={15} />
                    <span>{item.label}</span>
                  </Link>
                </motion.div>
              );
            })}
          </nav>

          <div className="mt-4 rounded-[20px] border border-emerald-400/20 bg-emerald-500/10 p-3 text-sm text-emerald-200">
            <div className="flex items-center gap-2 text-[0.9rem]"><Activity size={14} /> Live operational mode</div>
            <p className="mt-2 text-[11px] leading-5 text-emerald-100/80">QR, attendance, analytics, and admin workspaces remain connected.</p>
          </div>
        </motion.aside>

        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}

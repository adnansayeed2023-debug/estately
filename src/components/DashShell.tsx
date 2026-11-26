"use client";

import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";

export interface DashTab { id: string; label: string; icon: React.ReactNode }

export function useTab(tabs: DashTab[], base: string) {
  const params = useSearchParams();
  const router = useRouter();
  const current = tabs.find((t) => t.id === params.get("tab"))?.id ?? tabs[0].id;
  const setTab = (id: string) => router.replace(id === tabs[0].id ? base : `${base}?tab=${id}`, { scroll: false });
  return [current, setTab] as const;
}

export default function DashShell({ tabs, current, onTab, title, badge, children }: { tabs: DashTab[]; current: string; onTab: (id: string) => void; title: string; badge?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="hidden rounded-3xl bg-gradient-to-b from-navy to-[#0f171f] p-4 text-white shadow-xl lg:block">
            <div className="px-3 pb-4 pt-2">
              <p className="text-xs uppercase tracking-wider text-gold-400">{title}</p>
              {badge}
            </div>
            <nav className="space-y-1" aria-label={`${title} navigation`}>
              {tabs.map((t) => (
                <button key={t.id} onClick={() => onTab(t.id)} className={`relative flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${current === t.id ? "text-white" : "text-white/70 hover:bg-white/10 hover:text-white"}`} aria-current={current === t.id ? "page" : undefined}>
                  {current === t.id && <motion.span layoutId={`dash-${title}`} className="absolute inset-0 rounded-2xl bg-brand-600 shadow-lg shadow-brand-600/30" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                  <span className="relative">{t.icon}</span>
                  <span className="relative">{t.label}</span>
                </button>
              ))}
            </nav>
          </div>
          <nav className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:hidden" aria-label={`${title} navigation`}>
            {tabs.map((t) => (
              <button key={t.id} onClick={() => onTab(t.id)} className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${current === t.id ? "bg-brand-600 text-white shadow-md" : "border border-line bg-surface text-ink-soft"}`}>
                {t.icon} {t.label}
              </button>
            ))}
          </nav>
        </aside>
        <motion.div key={current} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="min-w-0">
          {children}
        </motion.div>
      </div>
    </div>
  );
}

export function StatCard({ icon, label, value, tint, delay = 0, sub }: { icon: React.ReactNode; label: string; value: React.ReactNode; tint: string; delay?: number; sub?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} whileHover={{ y: -4 }} className="card p-5">
      <span className={`grid h-11 w-11 place-items-center rounded-2xl ${tint}`}>{icon}</span>
      <p className="mt-4 text-3xl font-extrabold tracking-tight">{value}</p>
      <p className="text-sm text-muted">{label}</p>
      {sub && <p className="mt-1 text-xs font-semibold text-brand-600">{sub}</p>}
    </motion.div>
  );
}

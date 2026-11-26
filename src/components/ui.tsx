"use client";

import { motion, useInView, useMotionValue, animate } from "framer-motion";
import { FlaskConical, Star, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const focus = "focus-visible:outline-none focus-visible:ring-4";
export const btn = {
  primary: `inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:-translate-y-0.5 hover:bg-brand-700 active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 ${focus} focus-visible:ring-brand-400/40`,
  gold: `inline-flex items-center justify-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-navy shadow-lg shadow-gold-500/25 transition hover:-translate-y-0.5 hover:bg-gold-400 active:translate-y-0 ${focus} focus-visible:ring-gold-400/40`,
  dark: `inline-flex items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-black dark:bg-white dark:text-navy dark:hover:bg-gold-100 ${focus} focus-visible:ring-navy/30`,
  ghost: `inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-6 py-3 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-brand-500 hover:text-brand-700 dark:hover:text-brand-400 active:translate-y-0 ${focus} focus-visible:ring-brand-400/30`,
  small: "inline-flex items-center justify-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50",
  smallGhost: "inline-flex items-center justify-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs font-semibold text-ink-soft transition hover:border-brand-500 hover:text-brand-700 dark:hover:text-brand-400 disabled:opacity-50",
  icon: "grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-brand-500 hover:text-brand-600",
};

export const input =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";
export const label = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted";

export function Reveal({ children, delay = 0, className = "", y = 24 }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export function Stars({ value, size = 14, className = "" }: { value: number; size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(value) ? "fill-gold-500 text-gold-500" : "fill-line text-line"} aria-hidden="true" />
      ))}
    </span>
  );
}

export function Counter({ to, suffix = "", prefix = "", decimals = 0 }: { to: number; suffix?: string; prefix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const [text, setText] = useState(`${prefix}0${suffix}`);
  useEffect(() => {
    if (!inView) return;
    const ctrl = animate(mv, to, { duration: 1.8, ease: "easeOut", onUpdate: (v) => setText(`${prefix}${v.toLocaleString("en-US", { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}${suffix}`) });
    return () => ctrl.stop();
  }, [inView, to, mv, prefix, suffix, decimals]);
  return <span ref={ref}>{text}</span>;
}

export function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] ${light ? "text-gold-400" : "text-brand-600 dark:text-brand-400"}`}>
      <span className="h-px w-8 bg-gold-500" />
      {children}
    </span>
  );
}

export function SectionHeading({ eyebrow, title, sub, center = false, action }: { eyebrow: string; title: React.ReactNode; sub?: string; center?: boolean; action?: React.ReactNode }) {
  return (
    <Reveal className={`flex flex-col gap-4 ${center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}>
      <div className={center ? "max-w-2xl" : "max-w-2xl"}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-3 text-3xl font-bold leading-[1.1] tracking-tight text-ink sm:text-4xl md:text-[2.6rem]">{title}</h2>
        {sub && <p className="mt-3 text-base leading-relaxed text-muted">{sub}</p>}
      </div>
      {action}
    </Reveal>
  );
}

export function Serif({ children }: { children: React.ReactNode }) {
  return <span className="font-serif font-normal italic tracking-normal">{children}</span>;
}

export function DemoTag({ children = "Demo data", className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border border-gold-500/40 bg-gold-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-700 dark:bg-gold-500/15 dark:text-gold-400 ${className}`}>
      <FlaskConical size={10} aria-hidden="true" /> {children}
    </span>
  );
}

export function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${className}`}>{children}</span>;
}

export function Modal({ open, onClose, children, label: aria, wide = false }: { open: boolean; onClose: () => void; children: React.ReactNode; label: string; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[120] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label={aria}>
      <motion.button aria-label="Close dialog" className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
      <motion.div
        className={`card relative max-h-[92vh] w-full overflow-y-auto p-6 shadow-2xl sm:p-8 ${wide ? "max-w-3xl" : "max-w-lg"}`}
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
      >
        <button onClick={onClose} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-surface-3 hover:text-ink" aria-label="Close">
          <X size={18} />
        </button>
        {children}
      </motion.div>
    </div>
  );
}

export function Field({ label: l, children, error, hint }: { label: string; children: React.ReactNode; error?: string; hint?: string }) {
  return (
    <label className="block">
      <span className={label}>{l}</span>
      {children}
      {error ? <span className="mt-1 block text-xs font-medium text-rose-500">{error}</span> : hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export function Spinner() {
  return <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" aria-label="Loading" />;
}

export function EmptyState({ icon, title, body, action }: { icon: React.ReactNode; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="card grid place-items-center px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-900/30">{icon}</span>
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export const timeAgo = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export const prettyDate = (ymd: string) => new Date(`${ymd}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

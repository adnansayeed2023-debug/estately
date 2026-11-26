"use client";

import { motion } from "framer-motion";
import { useState } from "react";

export function BarChart({ data, color = "#10b981", unit = "", height = 180 }: { data: { label: string; value: number }[]; color?: string; unit?: string; height?: number }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div className="flex items-end gap-2 sm:gap-3" style={{ height }} role="img" aria-label={`Bar chart: ${data.map((d) => `${d.label} ${d.value}${unit}`).join(", ")}`}>
      {data.map((d, i) => (
        <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
          <span className={`text-[11px] font-bold transition ${hover === i ? "opacity-100" : "opacity-0"}`} style={{ color }}>{d.value}{unit}</span>
          <motion.div
            className="w-full max-w-[38px] rounded-xl"
            style={{ background: hover === i ? color : `linear-gradient(180deg, ${color}, ${color}88)` }}
            initial={{ height: 0 }}
            whileInView={{ height: `${(d.value / max) * 78}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: i * 0.06, ease: "easeOut" }}
          />
          <span className="text-[11px] font-medium text-muted">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function AreaChart({ series, labels, height = 220 }: { series: { name: string; color: string; values: number[] }[]; labels: string[]; height?: number }) {
  const W = 600;
  const H = 220;
  const pad = 24;
  const max = Math.max(...series.flatMap((s) => s.values)) * 1.15;
  const x = (i: number) => pad + (i * (W - pad * 2)) / (labels.length - 1);
  const y = (v: number) => H - pad - (v / max) * (H - pad * 2);
  const path = (vals: number[]) =>
    vals.reduce((acc, v, i) => {
      if (i === 0) return `M ${x(0)} ${y(v)}`;
      const cx = (x(i - 1) + x(i)) / 2;
      return `${acc} C ${cx} ${y(vals[i - 1])}, ${cx} ${y(v)}, ${x(i)} ${y(v)}`;
    }, "");
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-4 text-xs">
        {series.map((s) => (
          <span key={s.name} className="flex items-center gap-1.5 font-medium text-ink-soft"><span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} /> {s.name}</span>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height }} preserveAspectRatio="none" role="img" aria-label="Area chart">
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={pad} x2={W - pad} y1={pad + (i * (H - pad * 2)) / 3} y2={pad + (i * (H - pad * 2)) / 3} stroke="var(--line)" strokeDasharray="4 6" />
        ))}
        {series.map((s, si) => (
          <g key={s.name}>
            <defs>
              <linearGradient id={`area-${si}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={s.color} stopOpacity="0.35" />
                <stop offset="1" stopColor={s.color} stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.path d={`${path(s.values)} L ${x(s.values.length - 1)} ${H - pad} L ${x(0)} ${H - pad} Z`} fill={`url(#area-${si})`} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.6 }} />
            <motion.path d={path(s.values)} fill="none" stroke={s.color} strokeWidth="3.5" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: "easeInOut" }} />
          </g>
        ))}
      </svg>
      <div className="mt-1 flex justify-between px-4 text-[11px] text-muted">
        {labels.map((l) => <span key={l}>{l}</span>)}
      </div>
    </div>
  );
}

export function Donut({ parts, size = 160 }: { parts: { label: string; value: number; color: string }[]; size?: number }) {
  const total = parts.reduce((a, p) => a + p.value, 0);
  const r = 60;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 160 160" width={size} height={size} className="-rotate-90" role="img" aria-label="Donut chart">
        {parts.map((p) => {
          const len = (p.value / total) * c;
          const el = (
            <motion.circle key={p.label} cx="80" cy="80" r={r} fill="none" stroke={p.color} strokeWidth="22" strokeDasharray={`${len} ${c}`} strokeDashoffset={-offset} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} />
          );
          offset += len;
          return el;
        })}
      </svg>
      <ul className="space-y-2 text-sm">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2"><span className="h-3 w-3 rounded" style={{ background: p.color }} /> <span className="text-ink-soft">{p.label}</span> <b className="ml-auto pl-3">{Math.round((p.value / total) * 100)}%</b></li>
        ))}
      </ul>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { Building2, ChevronDown, MapPin, Search, ShieldCheck, Star, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import SearchSuggest from "../SearchSuggest";
import { Serif } from "../ui";
import { TYPES, type Mode } from "@/lib/data";

const BUY_PRICES = [0, 100000, 250000, 500000, 1000000, 2500000, 5000000, 10000000];
const RENT_PRICES = [0, 500, 1000, 2500, 5000, 10000, 25000, 50000];
const fmt = (v: number) => (v >= 1_000_000 ? `$${v / 1_000_000}M` : v >= 1000 ? `$${v / 1000}K` : `$${v}`);

export function HeroSearch({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("buy");
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [min, setMin] = useState(0);
  const [max, setMax] = useState(0);
  const prices = mode === "buy" ? BUY_PRICES : RENT_PRICES;
  const [error, setError] = useState("");

  const submit = (e?: React.FormEvent, override?: string) => {
    e?.preventDefault();
    if (min && max && min > max) return setError("Minimum price is higher than maximum.");
    setError("");
    const sp = new URLSearchParams({ mode });
    const loc = (override ?? q).trim();
    if (loc) sp.set("q", loc);
    if (type) sp.set("type", type);
    if (min) sp.set("min", String(min));
    if (max) sp.set("max", String(max));
    router.push(`/properties?${sp.toString()}`);
  };

  const sel = "w-full appearance-none bg-transparent pr-6 text-sm font-semibold text-ink outline-none cursor-pointer";
  return (
    <form onSubmit={submit} className={`card relative p-2 shadow-lift ${compact ? "" : "sm:p-3"}`} aria-label="Search properties">
      <div className="flex items-center gap-1 px-2 pb-2 pt-1" role="tablist" aria-label="Buy or rent">
        {(["buy", "rent"] as Mode[]).map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setMin(0); setMax(0); }} className={`relative rounded-full px-5 py-2 text-sm font-bold capitalize transition ${mode === m ? "text-white" : "text-ink-soft hover:text-ink"}`}>
            {mode === m && <motion.span layoutId={`mode-${compact}`} className="absolute inset-0 rounded-full bg-navy dark:bg-brand-600" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
            <span className="relative">{m}</span>
          </button>
        ))}
        <span className="ml-auto hidden items-center gap-1.5 pr-2 text-xs font-medium text-muted sm:flex"><ShieldCheck size={14} className="text-brand-600" /> Verified demo listings</span>
      </div>
      <div className="grid gap-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
        <div className="flex items-center gap-3 rounded-2xl bg-surface-2 px-4 py-3">
          <MapPin size={20} className="shrink-0 text-brand-600" />
          <div className="min-w-0 flex-1">
            <label htmlFor="hero-loc" className="block text-[11px] font-bold uppercase tracking-wider text-muted">Location</label>
            <SearchSuggest id="hero-loc" value={q} onChange={setQ} onPick={(v) => submit(undefined, v)} />
          </div>
        </div>
        <div className="relative flex items-center gap-3 rounded-2xl bg-surface-2 px-4 py-3">
          <Building2 size={20} className="shrink-0 text-brand-600" />
          <div className="min-w-0 flex-1">
            <label htmlFor="hero-type" className="block text-[11px] font-bold uppercase tracking-wider text-muted">Property type</label>
            <select id="hero-type" value={type} onChange={(e) => setType(e.target.value)} className={sel}>
              <option value="">All types</option>
              {TYPES.map((t) => <option key={t.id} value={t.id}>{t.plural}</option>)}
            </select>
          </div>
          <ChevronDown size={16} className="pointer-events-none absolute right-4 text-muted" />
        </div>
        <div className="relative flex items-center gap-3 rounded-2xl bg-surface-2 px-4 py-3">
          <Wallet size={20} className="shrink-0 text-brand-600" />
          <div className="min-w-0 flex-1">
            <label htmlFor="hero-min" className="block text-[11px] font-bold uppercase tracking-wider text-muted">Min price</label>
            <select id="hero-min" value={min} onChange={(e) => setMin(+e.target.value)} className={sel}>
              {prices.map((p) => <option key={p} value={p}>{p === 0 ? "No min" : fmt(p)}{mode === "rent" && p ? "/mo" : ""}</option>)}
            </select>
          </div>
          <ChevronDown size={16} className="pointer-events-none absolute right-4 text-muted" />
        </div>
        <div className="relative flex items-center gap-3 rounded-2xl bg-surface-2 px-4 py-3">
          <Wallet size={20} className="shrink-0 text-gold-500" />
          <div className="min-w-0 flex-1">
            <label htmlFor="hero-max" className="block text-[11px] font-bold uppercase tracking-wider text-muted">Max price</label>
            <select id="hero-max" value={max} onChange={(e) => setMax(+e.target.value)} className={sel}>
              {prices.map((p) => <option key={p} value={p}>{p === 0 ? "No max" : fmt(p)}{mode === "rent" && p ? "/mo" : ""}</option>)}
            </select>
          </div>
          <ChevronDown size={16} className="pointer-events-none absolute right-4 text-muted" />
        </div>
        <button className="flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-700">
          <Search size={18} /> Search Properties
        </button>
      </div>
      {error && <p className="px-3 pt-2 text-xs font-semibold text-rose-500" role="alert">{error}</p>}
    </form>
  );
}

export default function Hero() {
  return (
    <section className="px-3 pt-3 sm:px-4">
      <div className="relative mx-auto max-w-[1440px] overflow-hidden rounded-[2rem] bg-navy">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/hero.svg" alt="Illustration of a modern luxury villa with an infinity pool at golden hour" className="absolute inset-0 h-full w-full animate-ken object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy/85 via-navy/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy/70 to-transparent" />
        <div className="absolute inset-0 bg-navy/40 sm:hidden" />
        <div className="relative mx-auto max-w-7xl px-5 pb-40 pt-16 sm:px-8 sm:pt-24 lg:pb-48 lg:pt-28">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur">
            <Star size={13} className="fill-gold-400 text-gold-400" /> Find Your Dream Property. Live Your Dream Life.
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.8 }} className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Discover a Place You&apos;ll <Serif><span className="text-gold-gradient">Love</span></Serif> to Call Home.
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8 }} className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            Explore exceptional properties and find the perfect place for your next chapter.
          </motion.p>
          <motion.dl initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-10 flex flex-wrap gap-x-10 gap-y-4 text-white">
            {[["5", "Global cities"], ["20+", "Curated listings"], ["6", "Expert agents"]].map(([n, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="text-3xl font-extrabold">{n}</dd>
                <dd className="text-xs font-medium uppercase tracking-widest text-white/60">{l}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }} className="relative z-10 mx-auto -mt-28 max-w-6xl px-2 sm:px-6 lg:-mt-32">
        <HeroSearch />
      </motion.div>
    </section>
  );
}

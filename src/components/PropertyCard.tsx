"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Bath, BedDouble, GitCompareArrows, Heart, MapPin, Maximize } from "lucide-react";
import { CITIES, formatPrice, img, type Property } from "@/lib/data";
import { useStore } from "@/lib/store";

export function Specs({ p, className = "" }: { p: Property; className?: string }) {
  const items = [
    p.beds > 0 && { icon: <BedDouble size={15} />, text: `${p.beds} Beds` },
    p.baths > 0 && { icon: <Bath size={15} />, text: `${p.baths} Baths` },
    { icon: <Maximize size={15} />, text: `${p.area.toLocaleString("en-US")} sq ft` },
  ].filter(Boolean) as { icon: React.ReactNode; text: string }[];
  return (
    <ul className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-medium text-ink-soft ${className}`}>
      {items.map((i) => (
        <li key={i.text} className="flex items-center gap-1.5"><span className="text-brand-600 dark:text-brand-400">{i.icon}</span>{i.text}</li>
      ))}
    </ul>
  );
}

export function FavButton({ slug, className = "" }: { slug: string; className?: string }) {
  const { isFavorite, toggleFavorite, ready } = useStore();
  const on = ready && isFavorite(slug);
  return (
    <motion.button
      whileTap={{ scale: 0.85 }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(slug);
      }}
      className={`grid h-10 w-10 place-items-center rounded-full bg-white/95 shadow-md backdrop-blur transition hover:scale-105 dark:bg-navy/90 ${className}`}
      aria-label={on ? "Remove from favourites" : "Save to favourites"}
      aria-pressed={on}
    >
      <Heart size={18} className={on ? "fill-rose-500 text-rose-500" : "text-navy dark:text-white"} />
    </motion.button>
  );
}

export function CompareButton({ slug, small = false }: { slug: string; small?: boolean }) {
  const { state, toggleCompare, ready } = useStore();
  const on = ready && state.compare.includes(slug);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleCompare(slug);
      }}
      className={`inline-flex items-center gap-1.5 rounded-full border text-xs font-semibold transition ${small ? "px-2.5 py-1.5" : "px-3 py-2"} ${on ? "border-brand-600 bg-brand-600 text-white" : "border-line text-ink-soft hover:border-brand-500 hover:text-brand-700"}`}
      aria-pressed={on}
    >
      <GitCompareArrows size={14} /> {on ? "Comparing" : "Compare"}
    </button>
  );
}

const tagColor: Record<string, string> = {
  Featured: "bg-gold-500 text-navy",
  Exclusive: "bg-navy text-gold-400",
  New: "bg-brand-600 text-white",
  Hot: "bg-rose-500 text-white",
};

export default function PropertyCard({ p, view = "grid", priority = false }: { p: Property; view?: "grid" | "list"; priority?: boolean }) {
  const href = `/properties/${p.slug}`;
  const city = CITIES[p.city];
  if (view === "list") {
    return (
      <motion.article layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="group card flex flex-col overflow-hidden transition hover:shadow-lift sm:flex-row">
        <Link href={href} className="relative block aspect-[16/10] shrink-0 overflow-hidden sm:aspect-auto sm:w-[42%]" aria-label={p.title}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img(p.art)} alt={`${p.title}, ${p.type.toLowerCase()} in ${p.neighborhood}`} loading={priority ? "eager" : "lazy"} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          <Badges p={p} />
        </Link>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-2xl font-extrabold tracking-tight text-brand-700 dark:text-brand-400">{formatPrice(p)}</p>
              <h3 className="mt-1 text-lg font-bold leading-snug"><Link href={href} className="hover:text-brand-700">{p.title}</Link></h3>
            </div>
            <FavButton slug={p.slug} className="!shadow-none ring-1 ring-line" />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} className="shrink-0 text-gold-500" />{p.neighborhood}, {city.name}, {city.country}</p>
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-soft">{p.description[0]}</p>
          <Specs p={p} className="mt-4" />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 sm:mt-auto">
            <span className="rounded-full bg-surface-3 px-3 py-1 text-xs font-semibold text-ink-soft">{p.type} · For {p.mode === "buy" ? "Sale" : "Rent"}</span>
            <div className="flex gap-2">
              <CompareButton slug={p.slug} />
              <Link href={href} className="inline-flex items-center gap-1.5 rounded-full bg-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700 dark:bg-white dark:text-navy">View Details <ArrowUpRight size={14} /></Link>
            </div>
          </div>
        </div>
      </motion.article>
    );
  }
  return (
    <motion.article layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="group card relative flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden" aria-label={p.title}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img(p.art)} alt={`${p.title}, ${p.type.toLowerCase()} in ${p.neighborhood}`} loading={priority ? "eager" : "lazy"} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <span className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 to-transparent" />
        <Badges p={p} />
        <span className="absolute bottom-3 left-4 text-xl font-extrabold tracking-tight text-white drop-shadow">{formatPrice(p)}</span>
      </Link>
      <FavButton slug={p.slug} className="absolute right-3 top-3" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
          <span className="text-gold-600 dark:text-gold-400">{p.type}</span>
          <span className="text-muted">For {p.mode === "buy" ? "Sale" : "Rent"}</span>
        </div>
        <h3 className="mt-1.5 text-[17px] font-bold leading-snug"><Link href={href} className="transition hover:text-brand-700 dark:hover:text-brand-400">{p.title}</Link></h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} className="shrink-0 text-gold-500" /><span className="truncate">{p.neighborhood}, {city.label}</span></p>
        <Specs p={p} className="mt-4 border-t border-line pt-4" />
        <div className="mt-4 flex items-center justify-between gap-2">
          <CompareButton slug={p.slug} small />
          <Link href={href} className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 transition hover:gap-2 dark:text-brand-400">View Details <ArrowUpRight size={15} /></Link>
        </div>
      </div>
    </motion.article>
  );
}

function Badges({ p }: { p: Property }) {
  return (
    <span className="absolute left-3 top-3 flex flex-wrap gap-1.5">
      {p.tag && <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${tagColor[p.tag] ?? "bg-white text-navy"}`}>{p.tag}</span>}
      {p.status !== "active" && <span className="rounded-full bg-navy px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">{p.status}</span>}
      <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-navy/70 backdrop-blur">Demo listing</span>
    </span>
  );
}

"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, BadgeCheck, Briefcase, Building2, ChevronLeft, ChevronRight, Eye, Home, Phone, Quote, Search, Store, Trees, UserCheck, Castle } from "lucide-react";
import { useEffect, useState } from "react";
import PropertyCard from "../PropertyCard";
import Newsletter from "../Newsletter";
import { Counter, DemoTag, Reveal, SectionHeading, Serif, Stars, btn } from "../ui";
import { CITIES, NEIGHBORHOODS, TESTIMONIALS, TYPES, img, type CityId, type PropertyType } from "@/lib/data";
import { useStore } from "@/lib/store";

const typeIcons: Record<PropertyType, React.ReactNode> = { Apartment: <Building2 size={22} />, House: <Home size={22} />, Villa: <Castle size={22} />, Commercial: <Store size={22} />, Office: <Briefcase size={22} />, Land: <Trees size={22} /> };

export function Featured() {
  const { activeProperties } = useStore();
  const [tab, setTab] = useState<"all" | "buy" | "rent">("all");
  const list = activeProperties.filter((p) => (tab === "all" ? p.featured : p.mode === tab)).sort((a, b) => b.views - a.views).slice(0, 6);
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Featured properties"
        title={<>Handpicked homes worth <Serif>a closer look</Serif></>}
        sub="Our agents' favourite listings this month, from Gulshan penthouses to Palm Jumeirah villas."
        action={
          <div className="flex gap-1 rounded-full border border-line bg-surface p-1" role="tablist" aria-label="Filter featured properties">
            {(["all", "buy", "rent"] as const).map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`relative rounded-full px-5 py-2 text-sm font-semibold transition ${tab === t ? "text-white" : "text-ink-soft"}`}>
                {tab === t && <motion.span layoutId="feat-tab" className="absolute inset-0 rounded-full bg-brand-600" />}
                <span className="relative">{t === "all" ? "Featured" : t === "buy" ? "For Sale" : "For Rent"}</span>
              </button>
            ))}
          </div>
        }
      />
      <motion.div layout className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => <PropertyCard key={p.id} p={p} priority={i < 3} />)}
        </AnimatePresence>
      </motion.div>
      <div className="mt-10 flex justify-center">
        <Link href={tab === "all" ? "/properties" : `/properties?mode=${tab}`} className={btn.ghost}>View all properties <ArrowRight size={16} /></Link>
      </div>
    </section>
  );
}

export function Categories() {
  const { activeProperties } = useStore();
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Property categories" title={<>Every kind of space, <Serif>one search</Serif></>} />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TYPES.map((t, i) => (
          <Reveal key={t.id} delay={i * 0.05} className={i < 2 ? "lg:col-span-2" : ""}>
            <Link href={`/properties?type=${t.id}`} className="group relative block h-56 overflow-hidden rounded-3xl sm:h-64">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/art/p/${t.art}.svg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent" />
              <span className="absolute left-5 top-5 grid h-12 w-12 place-items-center rounded-2xl bg-white/15 text-white backdrop-blur">{typeIcons[t.id]}</span>
              <span className="absolute inset-x-5 bottom-5 flex items-end justify-between text-white">
                <span>
                  <span className="block text-xl font-bold">{t.label}</span>
                  <span className="text-sm text-white/70">{t.blurb} · {activeProperties.filter((p) => p.type === t.id).length} listings</span>
                </span>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-500 text-navy transition group-hover:rotate-45"><ArrowUpRight size={18} /></span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function WhyChoose() {
  const items = [
    { icon: <BadgeCheck size={24} />, title: "Verified listings", body: "Every listing is checked for ownership documents, accurate photos and real availability before it goes live." },
    { icon: <UserCheck size={24} />, title: "Professional agents", body: "Licensed, multilingual agents who know their neighbourhoods street by street and answer within the hour." },
    { icon: <Eye size={24} />, title: "Transparent information", body: "Clear prices, service charges, floor plans and neighbourhood data. No hidden fees, no surprises." },
    { icon: <Search size={24} />, title: "Easy property discovery", body: "Smart filters, saved searches, side-by-side comparison and one-tap viewing requests." },
  ];
  return (
    <section className="mt-24 bg-surface-2 py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:px-8">
        <Reveal>
          <div className="relative">
            <div className="overflow-hidden rounded-[2rem] shadow-lift">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img("kensington-garden-townhouse", 2)} alt="Illustration of a bright living room in a period townhouse" loading="lazy" className="aspect-[4/5] w-full object-cover" />
            </div>
            <div className="card absolute -bottom-6 -right-2 w-56 p-5 shadow-lift sm:-right-6">
              <p className="text-4xl font-extrabold text-brand-600"><Counter to={98} suffix="%" /></p>
              <p className="mt-1 text-sm text-muted">of clients would recommend their agent</p>
              <DemoTag className="mt-2">Demo stat</DemoTag>
            </div>
            <div className="card absolute -left-2 top-8 flex items-center gap-3 p-4 shadow-lift sm:-left-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold-100 text-gold-700"><BadgeCheck size={20} /></span>
              <div><p className="text-sm font-bold">100% verified</p><p className="text-xs text-muted">listing checks</p></div>
            </div>
          </div>
        </Reveal>
        <div>
          <SectionHeading eyebrow="Why choose ESTATELY" title={<>Real estate, done <Serif>with care</Serif></>} sub="We combine a curated international portfolio with local expertise, so buying, renting or investing feels clear and calm." />
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {items.map((it, i) => (
              <Reveal key={it.title} delay={i * 0.08}>
                <div className="card h-full p-6 transition hover:-translate-y-1 hover:shadow-soft">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-white">{it.icon}</span>
                  <h3 className="mt-5 text-lg font-bold">{it.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{it.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-8">
            {[[1250, "+", "Homes sold"], [18, "", "Years of expertise"], [4.9, "", "Avg. client rating"]].map(([n, s, l]) => (
              <div key={l as string}>
                <dd className="text-3xl font-extrabold text-ink"><Counter to={n as number} suffix={s as string} decimals={n === 4.9 ? 1 : 0} /></dd>
                <dt className="mt-1 text-xs font-medium uppercase tracking-wider text-muted">{l}</dt>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[11px] text-muted">Figures above are demonstration data.</p>
        </div>
      </div>
    </section>
  );
}

export function Locations() {
  const { activeProperties } = useStore();
  const ids = Object.keys(CITIES) as CityId[];
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Featured locations" title={<>Five cities, <Serif>one standard</Serif></>} sub="From Dhaka's lakeside towers to Manhattan's lofts, explore by destination." />
      <div className="mt-10 grid gap-4 md:grid-cols-6 md:grid-rows-2">
        {ids.map((c, i) => {
          const city = CITIES[c];
          const n = activeProperties.filter((p) => p.city === c).length;
          return (
            <Reveal key={c} delay={i * 0.06} className={i === 0 ? "md:col-span-3 md:row-span-2" : i < 3 ? "md:col-span-3" : "md:col-span-3 lg:col-span-3"}>
              <Link href={`/properties?city=${c}`} className={`group relative block overflow-hidden rounded-3xl ${i === 0 ? "h-72 md:h-full md:min-h-[520px]" : "h-60"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/art/cities/${c}.svg`} alt={`Illustrated skyline of ${city.name}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/10 to-transparent" />
                <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-navy">{n} properties</span>
                <span className="absolute inset-x-6 bottom-6 text-white">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">{city.country}</span>
                  <span className="mt-1 flex items-center gap-2 text-2xl font-bold sm:text-3xl">{city.name} <ArrowUpRight className="transition group-hover:translate-x-1 group-hover:-translate-y-1" size={22} /></span>
                  {i === 0 && <span className="mt-2 block max-w-sm text-sm text-white/75">{city.blurb}</span>}
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function Recent() {
  const { activeProperties } = useStore();
  const list = [...activeProperties].sort((a, b) => a.listedDaysAgo - b.listedDaysAgo).slice(0, 8);
  const [i, setI] = useState(0);
  const [per, setPer] = useState(4);
  useEffect(() => {
    const f = () => setPer(window.innerWidth < 640 ? 1 : window.innerWidth < 1024 ? 2 : 4);
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  const maxI = Math.max(0, list.length - per);
  const idx = Math.min(i, maxI);
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Recently added"
        title={<>Fresh on the <Serif>market</Serif></>}
        action={
          <div className="flex gap-2">
            <button onClick={() => setI(Math.max(0, idx - 1))} disabled={idx === 0} className={`${btn.icon} disabled:opacity-40`} aria-label="Previous properties"><ChevronLeft size={18} /></button>
            <button onClick={() => setI(Math.min(maxI, idx + 1))} disabled={idx >= maxI} className={`${btn.icon} disabled:opacity-40`} aria-label="Next properties"><ChevronRight size={18} /></button>
          </div>
        }
      />
      <div className="-mx-3 mt-10 overflow-hidden">
        <motion.div className="flex" animate={{ x: `-${(idx * 100) / per}%` }} transition={{ type: "spring", stiffness: 200, damping: 30 }}>
          {list.map((p) => (
            <div key={p.id} className="shrink-0 px-3" style={{ width: `${100 / per}%` }}>
              <PropertyCard p={p} />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export function Neighborhoods() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Popular neighbourhoods" title={<>Where our clients <Serif>love to live</Serif></>} />
      <div className="no-scrollbar -mx-4 mt-10 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
        {NEIGHBORHOODS.map((n, i) => (
          <Reveal key={n.name} delay={i * 0.05} className="w-[70%] shrink-0 snap-start sm:w-auto">
            <Link href={`/properties?q=${encodeURIComponent(n.q)}`} className="group block text-center">
              <span className="relative mx-auto block aspect-square overflow-hidden rounded-full ring-4 ring-surface shadow-soft transition group-hover:ring-gold-500">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/art/p/${n.art}.svg`} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              </span>
              <span className="mt-4 block font-bold">{n.name}</span>
              <span className="block text-xs text-muted">{n.stat} · {CITIES[n.city].name}</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Agents() {
  const { agents, activeProperties } = useStore();
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Meet our agents" title={<>Experts who <Serif>open doors</Serif></>} action={<Link href="/agents" className={btn.ghost}>All agents <ArrowRight size={16} /></Link>} />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {agents.filter((a) => a.active).slice(0, 4).map((a, i) => (
          <Reveal key={a.id} delay={i * 0.06}>
            <Link href={`/agents/${a.slug}`} className="group card block overflow-hidden transition hover:-translate-y-1 hover:shadow-lift">
              <div className="relative aspect-square overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.custom ? "/art/people/u4.svg" : `/art/agents/${a.slug}.svg`} alt={`Illustrated portrait of ${a.name}`} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-navy"><Stars value={a.rating} size={11} /> {a.rating.toFixed(1)} <span className="font-medium text-navy/50">demo</span></span>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-bold">{a.name}</h3>
                <p className="text-sm text-muted">{a.title}</p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-xs font-semibold text-ink-soft">
                  <span>{activeProperties.filter((p) => p.agentId === a.id).length} active listings</span>
                  <span className="flex items-center gap-1 text-brand-700 dark:text-brand-400">View Profile <ArrowUpRight size={14} /></span>
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Testimonials() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % TESTIMONIALS.length), 6500);
    return () => clearInterval(t);
  }, []);
  const t = TESTIMONIALS[i];
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-navy px-6 py-16 text-white sm:px-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-gold-500/20 blur-3xl" />
        <div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.4fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-400"><span className="h-px w-8 bg-gold-500" />Client stories</span>
            <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">Trusted by buyers, renters and <Serif>investors</Serif></h2>
            <p className="mt-4 text-white/60">Sample testimonials written for this portfolio demo.</p>
            <div className="mt-8 flex gap-2">
              {TESTIMONIALS.map((_, k) => (
                <button key={k} onClick={() => setI(k)} className={`h-2 rounded-full transition-all ${k === i ? "w-8 bg-gold-500" : "w-2 bg-white/30"}`} aria-label={`Show testimonial ${k + 1}`} />
              ))}
            </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.figure key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.45 }} className="rounded-3xl bg-white/5 p-8 ring-1 ring-white/10 backdrop-blur">
              <Quote className="text-gold-500" size={36} />
              <blockquote className="mt-4 text-lg leading-relaxed text-white/90 sm:text-xl">“{t.text}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/art/people/${t.avatar}.svg`} alt="" className="h-12 w-12 rounded-full" />
                <div>
                  <p className="font-bold">{t.name}</p>
                  <p className="text-sm text-white/60">{t.role}</p>
                </div>
                <Stars value={t.rating} className="ml-auto" />
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export function CtaBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-700">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/hero-dusk.svg" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-40 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-900 via-brand-800/90 to-brand-700/40" />
          <div className="relative grid gap-8 px-6 py-14 sm:px-12 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl">Thinking of selling or letting? <Serif><span className="text-gold-400">Get a free valuation.</span></Serif></h2>
              <p className="mt-4 max-w-lg text-white/75">List with ESTATELY and reach serious buyers in five international markets. Our agents handle photography, viewings and negotiation.</p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link href="/sell" className={btn.gold}>List Your Property <ArrowRight size={16} /></Link>
              <Link href="/contact" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"><Phone size={16} /> Talk to an agent</Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function NewsletterSection() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <Reveal>
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-600"><span className="h-px w-8 bg-gold-500" />Newsletter<span className="h-px w-8 bg-gold-500" /></span>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Be first to see <Serif>new listings</Serif></h2>
        <p className="mt-3 text-muted">Monthly market notes, new properties and price drops, straight to your inbox.</p>
        <div className="mx-auto max-w-md"><Newsletter /></div>
      </Reveal>
    </section>
  );
}

"use client";

import Link from "next/link";
import { ArrowUpRight, Building2, Mail, Phone, Search, Users } from "lucide-react";
import { useState } from "react";
import { DemoTag, EmptyState, Eyebrow, Reveal, Serif, Stars, input } from "@/components/ui";
import { CITIES, type CityId } from "@/lib/data";
import { useStore } from "@/lib/store";

export const agentImg = (a: { slug: string; custom?: boolean }) => (a.custom ? "/art/people/u4.svg" : `/art/agents/${a.slug}.svg`);

export default function AgentsClient() {
  const { agents, activeProperties } = useStore();
  const [q, setQ] = useState("");
  const [city, setCity] = useState<"" | CityId>("");
  const list = agents.filter((a) => a.active && (!city || a.cities.includes(city)) && `${a.name} ${a.title} ${a.specialties.join(" ")}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <Eyebrow>Our agents</Eyebrow>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Local experts, <Serif>global reach</Serif></h1>
        <p className="mt-4 text-muted">Every ESTATELY agent is licensed in their market and speaks your language. Ratings and review counts are clearly marked demo data.</p>
      </div>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <label htmlFor="agent-q" className="sr-only">Search agents</label>
          <input id="agent-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or specialty" className={`${input} !pl-11`} />
        </div>
        <label htmlFor="agent-city" className="sr-only">City</label>
        <select id="agent-city" value={city} onChange={(e) => setCity(e.target.value as CityId | "")} className={`${input} sm:w-60`}>
          <option value="">All cities</option>
          {(Object.keys(CITIES) as CityId[]).map((c) => <option key={c} value={c}>{CITIES[c].label}</option>)}
        </select>
      </div>
      {list.length === 0 ? (
        <div className="mt-10"><EmptyState icon={<Users size={24} />} title="No agents found" body="Try another name or city." /></div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((a, i) => {
            const count = activeProperties.filter((p) => p.agentId === a.id).length;
            return (
              <Reveal key={a.id} delay={(i % 3) * 0.06}>
                <article className="group card flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lift">
                  <Link href={`/agents/${a.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-surface-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={agentImg(a)} alt={`Illustrated portrait of ${a.name}`} loading="lazy" className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105" />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-navy">{a.years} yrs experience</span>
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-xl font-bold"><Link href={`/agents/${a.slug}`} className="hover:text-brand-700">{a.name}</Link></h2>
                    <p className="text-sm font-medium text-gold-600 dark:text-gold-400">{a.title}</p>
                    <p className="mt-1 text-xs text-muted">{a.cities.map((c) => CITIES[c].name).join(" · ")}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-sm"><Stars value={a.rating} /> <b>{a.rating.toFixed(1)}</b> <span className="text-muted">({a.reviews})</span> <DemoTag>Demo rating</DemoTag></div>
                    <ul className="mt-4 space-y-2 text-sm text-ink-soft">
                      <li className="flex items-center gap-2"><Building2 size={15} className="text-brand-600" /> {count} properties managed · {a.sold} closed</li>
                      <li><a href={`tel:${a.phone.replace(/[^+0-9]/g, "")}`} className="flex items-center gap-2 hover:text-brand-700"><Phone size={15} className="text-brand-600" /> {a.phone}</a></li>
                      <li><a href={`mailto:${a.email}`} className="flex items-center gap-2 hover:text-brand-700"><Mail size={15} className="text-brand-600" /> {a.email}</a></li>
                    </ul>
                    <Link href={`/agents/${a.slug}`} className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-full border border-line px-4 py-2.5 text-sm font-bold transition hover:border-brand-600 hover:bg-brand-600 hover:text-white mt-6">View Profile <ArrowUpRight size={15} /></Link>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}

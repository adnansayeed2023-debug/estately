"use client";

import Link from "next/link";
import { ArrowLeft, Award, Building2, CalendarCheck, Globe, Mail, MapPin, MessageSquare, Phone, Star, Users } from "lucide-react";
import { useState } from "react";
import { BookingForm, ContactForm } from "@/components/Forms";
import PropertyCard from "@/components/PropertyCard";
import { DemoTag, EmptyState, Modal, Spinner, Stars, btn } from "@/components/ui";
import { CITIES, TESTIMONIALS } from "@/lib/data";
import { useStore } from "@/lib/store";
import { agentImg } from "../AgentsClient";

export default function AgentProfile({ slug }: { slug: string }) {
  const { ready, findAgent, activeProperties } = useStore();
  const a = findAgent(slug);
  const [booking, setBooking] = useState(false);
  if (!a) {
    if (!ready) return <div className="grid min-h-[60vh] place-items-center"><Spinner /></div>;
    return <div className="mx-auto max-w-xl px-4 py-24"><EmptyState icon={<Users size={24} />} title="Agent not found" body="This profile may have moved." action={<Link href="/agents" className={btn.primary}>All agents</Link>} /></div>;
  }
  const listings = activeProperties.filter((p) => p.agentId === a.id);
  const reviews = TESTIMONIALS.slice(0, 3);
  return (
    <div className="pb-24">
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Link href="/agents" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 hover:text-white"><ArrowLeft size={16} /> All agents</Link>
          <div className="mt-8 grid gap-8 md:grid-cols-[260px_1fr] md:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={agentImg(a)} alt={`Illustrated portrait of ${a.name}`} className="aspect-square w-48 rounded-[2rem] object-cover ring-4 ring-gold-500/60 md:w-full" />
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-400">{a.title}</p>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">{a.name}</h1>
              <p className="mt-3 flex items-center gap-2 text-white/70"><MapPin size={16} className="text-gold-400" /> {a.cities.map((c) => CITIES[c].label).join(" · ")}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2"><Stars value={a.rating} /> <b>{a.rating.toFixed(1)}</b> <span className="text-white/60">from {a.reviews} reviews</span> <DemoTag>Demo rating</DemoTag></div>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#contact" className={btn.gold}><MessageSquare size={16} /> Contact {a.name.split(" ")[0]}</a>
                <button onClick={() => setBooking(true)} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold transition hover:bg-white/10"><CalendarCheck size={16} /> Book a viewing</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-10 grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8">
        <div className="min-w-0">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[[<Building2 key="1" />, listings.length, "Active listings"], [<Award key="2" />, a.sold, "Deals closed"], [<Star key="3" />, a.years, "Years experience"], [<Globe key="4" />, a.languages.length, "Languages"]].map(([icon, v, l]) => (
              <div key={l as string} className="card p-4">
                <span className="text-brand-600">{icon}</span>
                <p className="mt-2 text-2xl font-extrabold">{v as number}</p>
                <p className="text-xs text-muted">{l as string}</p>
              </div>
            ))}
          </div>
          <h2 className="mt-10 text-2xl font-bold">About {a.name.split(" ")[0]}</h2>
          <p className="mt-3 leading-relaxed text-ink-soft">{a.bio}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {a.specialties.map((s) => <span key={s} className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">{s}</span>)}
            {a.languages.map((l) => <span key={l} className="rounded-full bg-gold-100 px-3 py-1.5 text-xs font-bold text-gold-700 dark:bg-gold-500/15 dark:text-gold-400">{l}</span>)}
          </div>

          <h2 className="mt-12 text-2xl font-bold">Listings by {a.name.split(" ")[0]} <span className="text-muted">({listings.length})</span></h2>
          {listings.length ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2">{listings.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
          ) : (
            <p className="mt-4 text-muted">No active listings right now.</p>
          )}

          <h2 className="mt-12 text-2xl font-bold">Client reviews <DemoTag className="align-middle">Sample reviews</DemoTag></h2>
          <div className="mt-6 grid gap-4">
            {reviews.map((r) => (
              <figure key={r.name} className="card p-5">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/art/people/${r.avatar}.svg`} alt="" className="h-10 w-10 rounded-full" />
                  <div><p className="text-sm font-bold">{r.name}</p><p className="text-xs text-muted">{r.role}</p></div>
                  <Stars value={r.rating} className="ml-auto" />
                </div>
                <blockquote className="mt-3 text-sm leading-relaxed text-ink-soft">“{r.text}”</blockquote>
              </figure>
            ))}
          </div>
        </div>
        <aside id="contact" className="scroll-mt-24 lg:sticky lg:top-24 lg:h-fit">
          <div className="card p-6 shadow-soft">
            <h2 className="text-lg font-bold">Message {a.name.split(" ")[0]}</h2>
            <div className="mb-5 mt-3 space-y-2 text-sm">
              <a href={`tel:${a.phone.replace(/[^+0-9]/g, "")}`} className="flex items-center gap-2 text-ink-soft hover:text-brand-700"><Phone size={15} className="text-brand-600" /> {a.phone} <span className="text-[10px] text-muted">(demo)</span></a>
              <a href={`mailto:${a.email}`} className="flex items-center gap-2 text-ink-soft hover:text-brand-700"><Mail size={15} className="text-brand-600" /> {a.email}</a>
            </div>
            <ContactForm agentId={a.id} kind="agent" defaultMessage={`Hi ${a.name.split(" ")[0]}, I'd like some advice on buying or renting in ${CITIES[a.cities[0]].name}.`} />
          </div>
        </aside>
      </div>
      <Modal open={booking} onClose={() => setBooking(false)} label="Book a viewing" wide>
        <h2 className="pr-8 text-xl font-bold">Book a viewing with {a.name}</h2>
        <p className="mb-5 mt-1 text-sm text-muted">Pick one of {a.name.split(" ")[0]}'s properties, or any listing.</p>
        <BookingForm initialId={listings[0]?.id} onDone={() => setBooking(false)} />
      </Modal>
    </div>
  );
}

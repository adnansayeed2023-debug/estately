"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bath, BedDouble, Calculator, CalendarCheck, CalendarDays, Car, Check, ChevronLeft, ChevronRight, Copy, Expand, Eye, Heart, Home, Layers, Mail, MapPin, Maximize, MessageSquare, Phone, Ruler, Share2, Sparkles, Tag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { BookingForm, ContactForm } from "@/components/Forms";
import MapView from "@/components/MapView";
import PropertyCard, { CompareButton } from "@/components/PropertyCard";
import { DemoTag, EmptyState, Modal, Spinner, Stars, btn } from "@/components/ui";
import { CITIES, formatPrice, img } from "@/lib/data";
import { useStore } from "@/lib/store";

const NEARBY: Record<string, [string, string][]> = {
  dhaka: [["International school", "0.8 km"], ["Hospital", "1.6 km"], ["Shopping mall", "1.2 km"], ["Airport", "9 km"]],
  sylhet: [["Osmani Airport", "4 km"], ["City centre", "6 km"], ["Tea estate trails", "0.5 km"], ["Hospital", "5 km"]],
  dubai: [["Metro station", "0.9 km"], ["Beach", "1.1 km"], ["Mall", "2 km"], ["DXB Airport", "28 km"]],
  london: [["Underground station", "0.4 km"], ["Park", "0.3 km"], ["Primary school", "0.6 km"], ["Heathrow", "22 km"]],
  newyork: [["Subway station", "0.3 km"], ["Park", "0.5 km"], ["Grocery", "0.2 km"], ["JFK Airport", "26 km"]],
};

export default function PropertyDetail({ slug }: { slug: string }) {
  const { ready, findProperty, findAgent, activeProperties, trackView, isFavorite, toggleFavorite, toast } = useStore();
  const p = findProperty(slug);
  const [idx, setIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [more, setMore] = useState(false);
  const [contact, setContact] = useState(false);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    if (p) trackView(p.slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.slug]);

  const n = p?.images ?? 1;
  const go = (d: number) => setIdx((i) => (i + d + n) % n);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!lightbox) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Escape") setLightbox(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightbox, n]);

  if (!p) {
    if (!ready) return <div className="grid min-h-[60vh] place-items-center"><Spinner /></div>;
    return (
      <div className="mx-auto max-w-xl px-4 py-24">
        <EmptyState icon={<Home size={24} />} title="Property not found" body="This listing may have been removed or the link is incorrect." action={<Link href="/properties" className={btn.primary}>Browse properties</Link>} />
      </div>
    );
  }

  const city = CITIES[p.city];
  const agent = findAgent(p.agentId);
  const similar = activeProperties.filter((x) => x.id !== p.id && (x.type === p.type || x.city === p.city)).sort((a, b) => (b.type === p.type ? 1 : 0) - (a.type === p.type ? 1 : 0)).slice(0, 3);
  const fav = ready && isFavorite(p.slug);
  const images = Array.from({ length: n }, (_, i) => img(p.art, i + 1));
  const ppsf = p.area ? Math.round(p.price / p.area) : 0;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: p.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast("success", "Link copied", "Share it with family or friends.");
      }
    } catch {
      /* user cancelled */
    }
  };

  const facts: [React.ReactNode, string, string][] = [
    [<Tag key="t" size={18} />, "Property type", p.type],
    [<Sparkles key="s" size={18} />, "Listing", p.mode === "buy" ? "For sale" : "For rent"],
    [<Maximize key="m" size={18} />, "Total area", `${p.area.toLocaleString("en-US")} sq ft`],
    ...(p.beds ? [[<BedDouble key="b" size={18} />, "Bedrooms", String(p.beds)] as [React.ReactNode, string, string]] : []),
    ...(p.baths ? [[<Bath key="ba" size={18} />, "Bathrooms", String(p.baths)] as [React.ReactNode, string, string]] : []),
    ...(p.yearBuilt ? [[<CalendarDays key="y" size={18} />, "Year built", String(p.yearBuilt)] as [React.ReactNode, string, string]] : []),
    ...(p.floor ? [[<Layers key="f" size={18} />, "Floor", p.floor] as [React.ReactNode, string, string]] : []),
    [<Car key="c" size={18} />, "Parking", p.parking ? `${p.parking} spaces` : "None"],
    ...(p.mode === "buy" && ppsf ? [[<Ruler key="r" size={18} />, "Price per sq ft", `$${ppsf.toLocaleString()}`] as [React.ReactNode, string, string]] : []),
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      <nav className="flex flex-wrap items-center justify-between gap-3 text-sm" aria-label="Breadcrumb">
        <div className="flex flex-wrap items-center gap-2 text-muted">
          <Link href="/properties" className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-brand-700"><ArrowLeft size={16} /> Back to search</Link>
          <span className="hidden sm:inline">/</span>
          <Link href={`/properties?city=${p.city}`} className="hidden hover:text-ink sm:inline">{city.name}</Link>
          <span className="hidden sm:inline">/</span>
          <span className="hidden truncate text-ink-soft sm:inline">{p.neighborhood}</span>
        </div>
        <div className="flex gap-2">
          <button onClick={share} className={btn.smallGhost}><Share2 size={14} /> Share</button>
          <button onClick={() => toggleFavorite(p.slug)} className={`${btn.smallGhost} ${fav ? "!border-rose-300 !text-rose-600" : ""}`} aria-pressed={fav}><Heart size={14} className={fav ? "fill-rose-500" : ""} /> {fav ? "Saved" : "Save"}</button>
          <CompareButton slug={p.slug} />
        </div>
      </nav>

      {/* Gallery */}
      <section className="mt-5 grid gap-3 md:grid-cols-4 md:grid-rows-2" aria-label="Photo gallery">
        <div className="group relative overflow-hidden rounded-3xl md:col-span-2 md:row-span-2">
          <AnimatePresence mode="wait">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <motion.img key={idx} src={images[idx]} alt={`${p.title}, image ${idx + 1} of ${n}`} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} exit={{ opacity: 0.4 }} transition={{ duration: 0.3 }} className="aspect-[4/3] h-full w-full cursor-zoom-in object-cover md:aspect-auto md:min-h-[460px]" onClick={() => setLightbox(true)} />
          </AnimatePresence>
          <button onClick={() => go(-1)} className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-navy shadow-lg transition hover:scale-105" aria-label="Previous image"><ChevronLeft size={20} /></button>
          <button onClick={() => go(1)} className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-navy shadow-lg transition hover:scale-105" aria-label="Next image"><ChevronRight size={20} /></button>
          <div className="absolute bottom-3 left-3 flex gap-2">
            <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-navy">{idx + 1} / {n}</span>
            <span className="rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-navy/70">Illustration · demo</span>
          </div>
          <button onClick={() => setLightbox(true)} className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-navy/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur"><Expand size={13} /> Full screen</button>
        </div>
        {images.slice(1, 5).map((src, i) => (
          <button key={src} onClick={() => setIdx(i + 1)} className={`relative hidden overflow-hidden rounded-3xl md:block ${idx === i + 1 ? "ring-4 ring-brand-500" : ""}`} aria-label={`Show image ${i + 2}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 hover:scale-105" />
            {i === 3 && n > 5 && <span className="absolute inset-0 grid place-items-center bg-navy/60 text-lg font-bold text-white">+{n - 5} more</span>}
          </button>
        ))}
        <div className="no-scrollbar flex gap-2 overflow-x-auto md:hidden">
          {images.map((src, i) => (
            <button key={src} onClick={() => setIdx(i)} className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl ${idx === i ? "ring-2 ring-brand-500" : "opacity-70"}`} aria-label={`Show image ${i + 1}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">{p.type}</span>
            <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-gold-700 dark:bg-gold-500/15 dark:text-gold-400">For {p.mode === "buy" ? "Sale" : "Rent"}</span>
            {p.status !== "active" && <span className="rounded-full bg-navy px-3 py-1 text-xs font-bold uppercase text-white">{p.status}</span>}
            <DemoTag>Demo listing</DemoTag>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{p.title}</h1>
          <p className="mt-3 flex items-start gap-2 text-ink-soft"><MapPin size={18} className="mt-0.5 shrink-0 text-gold-500" />{p.address}</p>
          <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-2">
            <p className="text-4xl font-extrabold tracking-tight text-brand-700 dark:text-brand-400">{formatPrice(p)}</p>
            {city.currency && <p className="pb-1 text-sm text-muted">≈ {city.currency.code} {Math.round(p.price * city.currency.rate).toLocaleString("en-US")}{p.mode === "rent" ? "/mo" : ""}</p>}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
            <span className="flex items-center gap-1.5"><CalendarDays size={15} /> Listed {p.listedDaysAgo === 0 ? "today" : `${p.listedDaysAgo} days ago`}</span>
            <span className="flex items-center gap-1.5"><Eye size={15} /> {p.views.toLocaleString()} views</span>
            <span className="flex items-center gap-1.5"><Heart size={15} /> {p.saves} saves</span>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              p.beds > 0 && [<BedDouble key="b" />, `${p.beds}`, "Bedrooms"],
              p.baths > 0 && [<Bath key="ba" />, `${p.baths}`, "Bathrooms"],
              [<Maximize key="m" />, p.area.toLocaleString("en-US"), "Sq ft"],
              [<Car key="c" />, `${p.parking}`, "Parking"],
            ].filter(Boolean).map((x) => {
              const [icon, v, l] = x as [React.ReactNode, string, string];
              return (
                <div key={l} className="card flex items-center gap-3 p-4">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30">{icon}</span>
                  <div><p className="text-lg font-extrabold">{v}</p><p className="text-xs text-muted">{l}</p></div>
                </div>
              );
            })}
          </div>

          <Section title="About this property">
            <div className={`space-y-4 leading-relaxed text-ink-soft ${!more && p.description.length > 1 ? "line-clamp-4" : ""}`}>
              {p.description.map((para, i) => <p key={i}>{para}</p>)}
            </div>
            {p.description.length > 1 && <button onClick={() => setMore((m) => !m)} className="mt-3 text-sm font-bold text-brand-700 dark:text-brand-400">{more ? "Show less" : "Read more"}</button>}
          </Section>

          <Section title="Property details">
            <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {facts.map(([icon, k, v]) => (
                <div key={k} className="flex items-center gap-3 bg-surface px-4 py-3.5">
                  <span className="text-brand-600">{icon}</span>
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd className="ml-auto text-right text-sm font-bold">{v}</dd>
                </div>
              ))}
            </dl>
          </Section>

          {p.features.length > 0 && (
            <Section title="Features">
              <ul className="grid gap-3 sm:grid-cols-2">
                {p.features.map((f) => <li key={f} className="flex items-center gap-3 text-sm font-medium"><span className="grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-white"><Check size={13} /></span>{f}</li>)}
              </ul>
            </Section>
          )}

          {p.amenities.length > 0 && (
            <Section title="Amenities">
              <div className="flex flex-wrap gap-2">
                {p.amenities.map((a) => <span key={a} className="rounded-full border border-line bg-surface-2 px-4 py-2 text-sm font-medium">{a}</span>)}
              </div>
            </Section>
          )}

          <Section title="Location">
            <MapView lat={p.lat} lng={p.lng} label={p.title} water={p.city === "dubai" || p.city === "london"} className="h-72 sm:h-80" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(NEARBY[p.city] ?? []).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between rounded-xl bg-surface-2 px-4 py-3 text-sm"><span className="font-medium">{k}</span><span className="text-muted">{v}</span></div>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">Distances are approximate demo values.</p>
          </Section>

          {p.mode === "buy" && <Mortgage price={p.price} />}
        </div>

        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          {agent && (
            <div className="card p-6 shadow-soft">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Listed by</p>
              <Link href={`/agents/${agent.slug}`} className="mt-4 flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={agent.custom ? "/art/people/u4.svg" : `/art/agents/${agent.slug}.svg`} alt={`Portrait of ${agent.name}`} className="h-16 w-16 rounded-2xl object-cover" />
                <div>
                  <p className="text-lg font-bold hover:text-brand-700">{agent.name}</p>
                  <p className="text-sm text-muted">{agent.title}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs"><Stars value={agent.rating} size={12} /> <b>{agent.rating.toFixed(1)}</b> <span className="text-muted">({agent.reviews} demo reviews)</span></p>
                </div>
              </Link>
              <div className="mt-5 grid gap-2">
                <button onClick={() => setContact(true)} className={btn.primary}><MessageSquare size={16} /> Contact Agent</button>
                <button onClick={() => setBooking(true)} className={btn.gold}><CalendarCheck size={16} /> Schedule a Visit</button>
              </div>
              <div className="mt-5 space-y-2 border-t border-line pt-5 text-sm">
                <a href={`tel:${agent.phone.replace(/[^+0-9]/g, "")}`} className="flex items-center gap-3 text-ink-soft hover:text-brand-700"><Phone size={16} className="text-brand-600" /> {agent.phone} <span className="text-[10px] text-muted">(demo)</span></a>
                <a href={`mailto:${agent.email}`} className="flex items-center gap-3 text-ink-soft hover:text-brand-700"><Mail size={16} className="text-brand-600" /> {agent.email}</a>
                <button onClick={async () => { try { await navigator.clipboard.writeText(p.address); toast("success", "Address copied"); } catch { toast("error", "Couldn't copy"); } }} className="flex items-center gap-3 text-ink-soft hover:text-brand-700"><Copy size={16} className="text-brand-600" /> Copy address</button>
              </div>
            </div>
          )}
          <div className="card mt-4 bg-gradient-to-br from-brand-700 to-brand-900 p-6 text-white">
            <p className="text-sm font-semibold text-gold-400">Need help deciding?</p>
            <p className="mt-1 text-lg font-bold">Compare this home side by side with up to two others.</p>
            <Link href="/compare" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-white underline-offset-4 hover:underline">Open compare tool <ChevronRight size={16} /></Link>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-20">
          <h2 className="text-2xl font-bold sm:text-3xl">Similar properties</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => <PropertyCard key={s.id} p={s} />)}
          </div>
        </section>
      )}

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-line bg-bg/95 p-3 backdrop-blur lg:hidden">
        <button onClick={() => setContact(true)} className={`${btn.ghost} flex-1 !px-3`}><MessageSquare size={16} /> Contact</button>
        <button onClick={() => setBooking(true)} className={`${btn.primary} flex-1 !px-3`}><CalendarCheck size={16} /> Schedule visit</button>
      </div>

      <Modal open={contact} onClose={() => setContact(false)} label="Contact agent">
        <h2 className="pr-8 text-xl font-bold">Contact {agent?.name ?? "agent"}</h2>
        <p className="mb-5 mt-1 text-sm text-muted">About {p.title}</p>
        <ContactForm agentId={p.agentId} propertyId={p.id} onDone={() => setContact(false)} />
      </Modal>
      <Modal open={booking} onClose={() => setBooking(false)} label="Schedule a visit" wide>
        <h2 className="pr-8 text-xl font-bold">Schedule a visit</h2>
        <p className="mb-5 mt-1 text-sm text-muted">{p.title} · {p.neighborhood}, {city.name}</p>
        <BookingForm propertyId={p.id} onDone={() => setBooking(false)} />
      </Modal>

      <AnimatePresence>
        {lightbox && (
          <motion.div className="fixed inset-0 z-[130] flex flex-col bg-black/95" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Image viewer">
            <div className="flex items-center justify-between p-4 text-white">
              <span className="text-sm font-semibold">{p.title} · {idx + 1} / {n}</span>
              <button onClick={() => setLightbox(false)} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Close viewer"><X size={20} /></button>
            </div>
            <div className="relative flex flex-1 items-center justify-center px-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <motion.img key={idx} src={images[idx]} alt={`${p.title}, image ${idx + 1}`} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="max-h-[78vh] max-w-full rounded-2xl object-contain" />
              <button onClick={() => go(-1)} className="absolute left-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Previous image"><ChevronLeft /></button>
              <button onClick={() => go(1)} className="absolute right-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Next image"><ChevronRight /></button>
            </div>
            <div className="no-scrollbar flex justify-center gap-2 overflow-x-auto p-4">
              {images.map((src, i) => (
                <button key={src} onClick={() => setIdx(i)} className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg ${idx === i ? "ring-2 ring-gold-500" : "opacity-50"}`} aria-label={`Image ${i + 1}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12 border-t border-line pt-10">
      <h2 className="mb-5 text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Mortgage({ price }: { price: number }) {
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(6.5);
  const [years, setYears] = useState(25);
  const loan = price * (1 - down / 100);
  const m = rate / 100 / 12;
  const nper = years * 12;
  const pay = m ? (loan * m) / (1 - Math.pow(1 + m, -nper)) : loan / nper;
  return (
    <Section title="Mortgage calculator">
      <div className="card grid gap-6 p-6 md:grid-cols-[1fr_auto]">
        <div className="space-y-5">
          <Range label="Down payment" value={down} set={setDown} min={5} max={80} step={1} show={`${down}% · $${Math.round(price * (down / 100)).toLocaleString()}`} />
          <Range label="Interest rate" value={rate} set={setRate} min={1} max={15} step={0.1} show={`${rate.toFixed(1)}%`} />
          <Range label="Loan term" value={years} set={setYears} min={5} max={35} step={1} show={`${years} years`} />
        </div>
        <div className="grid place-items-center rounded-2xl bg-brand-50 p-6 text-center dark:bg-brand-900/30 md:w-56">
          <Calculator className="text-brand-600" />
          <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted">Est. monthly payment</p>
          <p className="mt-1 text-3xl font-extrabold text-brand-700 dark:text-brand-400">${Math.round(pay).toLocaleString()}</p>
          <p className="mt-1 text-xs text-muted">Loan ${Math.round(loan).toLocaleString()}</p>
          <p className="mt-2 text-[10px] text-muted">Illustrative only, not financial advice.</p>
        </div>
      </div>
    </Section>
  );
}

function Range({ label, value, set, min, max, step, show }: { label: string; value: number; set: (v: number) => void; min: number; max: number; step: number; show: string }) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm"><span className="font-semibold">{label}</span><span className="font-bold text-brand-700 dark:text-brand-400">{show}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(+e.target.value)} className="mt-2 w-full" />
    </label>
  );
}

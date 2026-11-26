import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Gem, HeartHandshake, ShieldCheck } from "lucide-react";
import { Eyebrow, Serif, btn } from "@/components/ui";

export const metadata: Metadata = {
  title: "About ESTATELY",
  description: "ESTATELY is a premium real estate agency and property listing platform connecting buyers, renters and investors with verified homes in five international cities.",
  alternates: { canonical: "/about" },
};

const values = [
  { icon: <ShieldCheck />, t: "Integrity first", b: "Verified listings, honest pricing and clear paperwork, every time." },
  { icon: <Gem />, t: "Curated quality", b: "We list fewer properties, and we know every one of them well." },
  { icon: <Compass />, t: "Local expertise", b: "Agents who live in the neighbourhoods they sell." },
  { icon: <HeartHandshake />, t: "Lasting relationships", b: "Most of our clients come back, or send their friends." },
];

export default function AboutPage() {
  return (
    <div className="pb-24">
      <section className="mx-auto grid max-w-7xl gap-10 px-4 pt-12 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
        <div>
          <Eyebrow>About us</Eyebrow>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">We help people find places they&apos;ll <Serif>love to live</Serif></h1>
          <p className="mt-5 leading-relaxed text-muted">ESTATELY began with a simple idea: buying or renting a home should feel exciting, not stressful. Today our team serves clients across Dhaka, Sylhet, Dubai, London and New York with one consistent standard of care.</p>
          <p className="mt-4 leading-relaxed text-muted">We pair a curated, verified portfolio with tools that make decisions easier: smart search, side-by-side comparison, instant viewing requests and transparent property data.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/properties" className={btn.primary}>Explore properties <ArrowRight size={16} /></Link>
            <Link href="/agents" className={btn.ghost}>Meet the team</Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/p/sylhet-tea-garden-villa-1.svg" alt="Illustration of a villa beside tea gardens" className="aspect-[3/4] w-full rounded-3xl object-cover shadow-lift" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/p/tribeca-penthouse-loft-2.svg" alt="Illustration of a loft living room" className="mt-12 aspect-[3/4] w-full rounded-3xl object-cover shadow-lift" />
        </div>
      </section>
      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-4">
          {[["2008", "Founded (demo)"], ["5", "Global cities"], ["1,250+", "Homes sold (demo)"], ["4.9/5", "Client rating (demo)"]].map(([n, l]) => (
            <div key={l} className="bg-surface p-8 text-center"><p className="text-3xl font-extrabold text-brand-600">{n}</p><p className="mt-1 text-sm text-muted">{l}</p></div>
          ))}
        </div>
      </section>
      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold">Our values</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.t} className="card p-6"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-400">{v.icon}</span><h3 className="mt-4 text-lg font-bold">{v.t}</h3><p className="mt-2 text-sm text-muted">{v.b}</p></div>
          ))}
        </div>
      </section>
      <section className="mx-auto mt-24 grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
        <div id="privacy" className="card scroll-mt-24 p-6">
          <h2 className="text-xl font-bold">Privacy</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">This is a portfolio demonstration. Accounts, favourites, enquiries and bookings are stored only in your browser&apos;s localStorage and are never sent to a server. Clear your browser data or use &ldquo;Reset demo&rdquo; in the admin dashboard to remove them.</p>
        </div>
        <div id="terms" className="card scroll-mt-24 p-6">
          <h2 className="text-xl font-bold">Terms</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">All properties, prices, agents, ratings and reviews on ESTATELY are fictional demonstration data. Images are original illustrations. Nothing on this site is an offer to buy, sell or let real property.</p>
        </div>
      </section>
    </div>
  );
}

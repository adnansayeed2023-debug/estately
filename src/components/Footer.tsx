"use client";

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import Logo from "./Logo";
import Newsletter from "./Newsletter";

const cols = [
  { title: "Discover", links: [["Buy a home", "/properties?mode=buy"], ["Rent a home", "/properties?mode=rent"], ["Villas", "/properties?type=Villa"], ["Commercial", "/properties?type=Commercial"], ["Land & plots", "/properties?type=Land"]] },
  { title: "Company", links: [["About us", "/about"], ["Our agents", "/agents"], ["Contact", "/contact"], ["Sell with us", "/sell"], ["Book a viewing", "/schedule"]] },
  { title: "Account", links: [["Login", "/login"], ["Create account", "/register"], ["Dashboard", "/dashboard"], ["Favourites", "/favorites"], ["Compare", "/compare"]] },
];

export default function Footer() {
  return (
    <footer className="mt-auto bg-navy text-white/80">
      <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/10 pb-12 lg:grid-cols-[1.3fr_2fr_1.3fr]">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">Find Your Dream Property. Live Your Dream Life. Premium homes, offices and land across Dhaka, Sylhet, Dubai, London and New York.</p>
            <ul className="mt-6 space-y-2.5 text-sm">
              <li className="flex items-center gap-2.5"><MapPin size={16} className="text-gold-500" /> Gulshan Avenue, Dhaka (demo address)</li>
              <li className="flex items-center gap-2.5"><Phone size={16} className="text-gold-500" /> +880 1700-000100 (demo)</li>
              <li className="flex items-center gap-2.5"><Mail size={16} className="text-gold-500" /> hello@estately.demo</li>
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {cols.map((c) => (
              <div key={c.title}>
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">{c.title}</h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {c.links.map(([l, h]) => (
                    <li key={l}><Link href={h} className="transition hover:text-white">{l}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">Market insights</h3>
            <p className="mt-4 text-sm text-white/60">New listings, price trends and buying guides. One email a month.</p>
            <Newsletter dark />
          </div>
        </div>
        <div className="flex flex-col gap-3 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ESTATELY. Portfolio demo: all listings, agents, prices and ratings are fictional demonstration data.</p>
          <div className="flex gap-5">
            <Link href="/about#privacy" className="hover:text-white">Privacy</Link>
            <Link href="/about#terms" className="hover:text-white">Terms</Link>
            <Link href="/sitemap.xml" className="hover:text-white">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

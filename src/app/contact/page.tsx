import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/Forms";
import MapView from "@/components/MapView";
import { Eyebrow, Serif } from "@/components/ui";
import { AGENTS, CITIES } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Talk to ESTATELY about buying, renting, selling or investing. Offices in Dhaka, Sylhet, Dubai, London and New York.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <Eyebrow>Contact</Eyebrow>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Let&apos;s find your <Serif>next place</Serif></h1>
        <p className="mt-4 text-muted">Send us a message and the right agent will reply, usually within the hour during office hours.</p>
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="card p-6 shadow-soft sm:p-8">
          <h2 className="mb-5 text-xl font-bold">Send a message</h2>
          <ContactForm kind="contact" cta="Send message" />
        </div>
        <div className="space-y-4">
          <MapView lat={23.7808} lng={90.4165} label="ESTATELY head office" className="h-64" />
          <div className="card space-y-3 p-6 text-sm">
            <p className="flex items-center gap-3"><MapPin size={18} className="text-brand-600" /> Gulshan Avenue, Gulshan 1, Dhaka (demo)</p>
            <p className="flex items-center gap-3"><Phone size={18} className="text-brand-600" /> <a href="tel:+8801700000100" className="hover:text-brand-700">+880 1700-000100 (demo)</a></p>
            <p className="flex items-center gap-3"><Mail size={18} className="text-brand-600" /> <a href="mailto:hello@estately.demo" className="hover:text-brand-700">hello@estately.demo</a></p>
            <p className="flex items-center gap-3"><Clock size={18} className="text-brand-600" /> Sat to Thu, 9:00 AM to 7:00 PM</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(Object.keys(CITIES) as (keyof typeof CITIES)[]).map((c) => {
              const a = AGENTS.find((x) => x.cities[0] === c) ?? AGENTS.find((x) => x.cities.includes(c));
              return (
                <div key={c} className="card p-4">
                  <p className="font-bold">{CITIES[c].name}</p>
                  <p className="text-xs text-muted">{a?.name}</p>
                  <a href={`tel:${a?.phone.replace(/[^+0-9]/g, "")}`} className="mt-1 block text-xs font-semibold text-brand-700 dark:text-brand-400">{a?.phone}</a>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

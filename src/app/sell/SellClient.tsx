"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeCheck, Camera, Check, Handshake, LineChart, Send } from "lucide-react";
import { useState } from "react";
import { DemoTag, Eyebrow, Field, Serif, btn, input } from "@/components/ui";
import { CITIES, TYPES, type CityId, type Mode, type PropertyType } from "@/lib/data";
import { useStore } from "@/lib/store";

// Rough demo price per sq ft by city and listing type, used for an indicative valuation.
const PSF: Record<CityId, number> = { dhaka: 160, sylhet: 75, dubai: 620, london: 1350, newyork: 1600 };

export default function SellClient() {
  const { user, addInquiry, toast, agents } = useStore();
  const [mode, setMode] = useState<Mode>("buy");
  const [type, setType] = useState<PropertyType>("Apartment");
  const [city, setCity] = useState<CityId>("dhaka");
  const [area, setArea] = useState("1800");
  const [beds, setBeds] = useState("3");
  const [address, setAddress] = useState("");
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const sq = +area || 0;
  const typeMult = type === "Villa" ? 1.25 : type === "Land" ? 0.45 : type === "Commercial" || type === "Office" ? 1.1 : 1;
  const sale = sq * PSF[city] * typeMult;
  const est = mode === "buy" ? sale : sale * 0.0045;
  const fmt = (v: number) => `$${Math.round(v / (mode === "buy" ? 1000 : 10)) * (mode === "buy" ? 1000 : 10)}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const agent = agents.find((a) => a.active && a.cities.includes(city));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (sq < 100) er.area = "Please enter the size in square feet.";
    if (address.trim().length < 5) er.address = "Please enter the property address.";
    if (name.trim().length < 2) er.name = "Please enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(email)) er.email = "Please enter a valid email.";
    if (phone.replace(/[^0-9]/g, "").length < 7) er.phone = "Please enter a valid phone.";
    setErrors(er);
    if (Object.keys(er).length) return;
    addInquiry({ kind: "sell", agentId: agent?.id, name, email, phone, message: `${mode === "buy" ? "Sell" : "Let"} a ${type.toLowerCase()} in ${CITIES[city].name}: ${address}. ${sq} sq ft${type !== "Land" ? `, ${beds} beds` : ""}. ${notes}`.trim() });
    toast("success", "Listing request received", `${agent?.name ?? "An agent"} will call you to arrange photos (demo).`);
    setDone(true);
  };

  return (
    <div className="pb-24">
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <Eyebrow>Sell or let with us</Eyebrow>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">List your property with <Serif>confidence</Serif></h1>
            <p className="mt-4 max-w-md text-muted">Get an instant indicative valuation, then a local agent handles photography, viewings, negotiation and paperwork.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[[<LineChart key="1" />, "Free valuation", "Data-led pricing from local experts."], [<Camera key="2" />, "Pro photography", "Photos, floor plans and video tours."], [<BadgeCheck key="3" />, "Verified buyers", "We pre-qualify every enquiry."], [<Handshake key="4" />, "Expert negotiation", "Agents who know the market."]].map(([i, t, b]) => (
                <div key={t as string} className="card p-5"><span className="text-brand-600">{i}</span><p className="mt-3 font-bold">{t}</p><p className="text-sm text-muted">{b}</p></div>
              ))}
            </div>
            <div className="card mt-6 overflow-hidden bg-gradient-to-br from-navy to-[#22313f] p-6 text-white">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">Indicative {mode === "buy" ? "sale price" : "monthly rent"}</p>
              <motion.p key={Math.round(est)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-2 text-4xl font-extrabold">{sq ? `${fmt(est * 0.92)} – ${fmt(est * 1.08)}` : "—"}</motion.p>
              <p className="mt-2 text-sm text-white/60">{type} · {sq.toLocaleString()} sq ft · {CITIES[city].label}</p>
              <DemoTag className="mt-3">Demo estimate, not a formal valuation</DemoTag>
            </div>
          </div>

          <div className="card p-6 shadow-lift sm:p-8">
            {done ? (
              <div className="py-10 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-600 text-white"><Check size={30} /></span>
                <h2 className="mt-5 text-2xl font-bold">Thank you, {name.split(" ")[0]}!</h2>
                <p className="mt-2 text-muted">{agent?.name ?? "A local agent"} will contact you within one working day to book a valuation visit.</p>
                <p className="mt-3"><DemoTag>Demo request, saved in this browser</DemoTag></p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <button onClick={() => setDone(false)} className={btn.ghost}>List another property</button>
                  <Link href="/properties" className={btn.primary}>Browse listings</Link>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-5" noValidate>
                <h2 className="text-xl font-bold">Property details</h2>
                <div className="grid grid-cols-2 gap-1 rounded-full bg-surface-3 p-1">
                  {(["buy", "rent"] as Mode[]).map((m) => <button type="button" key={m} onClick={() => setMode(m)} className={`rounded-full py-2.5 text-sm font-bold ${mode === m ? "bg-surface text-brand-700 shadow-sm dark:text-brand-400" : "text-muted"}`} aria-pressed={mode === m}>{m === "buy" ? "I want to sell" : "I want to let"}</button>)}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Property type"><select value={type} onChange={(e) => setType(e.target.value as PropertyType)} className={input}>{TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select></Field>
                  <Field label="City"><select value={city} onChange={(e) => setCity(e.target.value as CityId)} className={input}>{(Object.keys(CITIES) as CityId[]).map((c) => <option key={c} value={c}>{CITIES[c].label}</option>)}</select></Field>
                  <Field label="Size (sq ft)" error={errors.area}><input inputMode="numeric" value={area} onChange={(e) => setArea(e.target.value.replace(/[^0-9]/g, ""))} className={input} /></Field>
                  {type !== "Land" && type !== "Commercial" && type !== "Office" && <Field label="Bedrooms"><select value={beds} onChange={(e) => setBeds(e.target.value)} className={input}>{["1", "2", "3", "4", "5", "6+"].map((b) => <option key={b}>{b}</option>)}</select></Field>}
                  <div className="sm:col-span-2"><Field label="Address" error={errors.address}><input value={address} onChange={(e) => setAddress(e.target.value)} className={input} placeholder="Street, area, city" /></Field></div>
                </div>
                <h2 className="pt-2 text-xl font-bold">Your contact details</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" error={errors.name}><input value={name} onChange={(e) => setName(e.target.value)} className={input} autoComplete="name" /></Field>
                  <Field label="Phone" error={errors.phone}><input value={phone} onChange={(e) => setPhone(e.target.value)} className={input} autoComplete="tel" /></Field>
                  <div className="sm:col-span-2"><Field label="Email" error={errors.email}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} autoComplete="email" /></Field></div>
                  <div className="sm:col-span-2"><Field label="Anything else? (optional)"><textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={input} placeholder="Renovations, timing, tenants in place…" /></Field></div>
                </div>
                <button className={`${btn.primary} w-full`}><Send size={16} /> Request free valuation</button>
                <p className="text-center text-[11px] text-muted">Demo form: your request appears in the admin and agent dashboards in this browser.</p>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

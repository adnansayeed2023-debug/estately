"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarCheck, CalendarDays, CalendarPlus, Check, Clock, Send, Video, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { CITIES, formatPrice, img } from "@/lib/data";
import { useStore, type Appointment } from "@/lib/store";
import { DemoTag, Field, btn, input, prettyDate } from "./ui";

export const SLOTS = ["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"];
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function nextDays(n = 14) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return d;
  });
}

// Deterministic "agent calendar": a few slots per day are already taken (demo).
function takenSlots(propertyId: string, date: string, booked: Appointment[]) {
  let h = 0;
  for (const c of propertyId + date) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  const taken = new Set([SLOTS[h % SLOTS.length], SLOTS[(h >> 4) % SLOTS.length]]);
  booked.filter((a) => a.propertyId === propertyId && a.date === date && a.status !== "cancelled").forEach((a) => taken.add(a.time));
  return taken;
}

const emailOk = (s: string) => /^\S+@\S+\.\S+$/.test(s);
const phoneOk = (s: string) => s.replace(/[^0-9]/g, "").length >= 7;

function icsFor(a: Appointment, title: string, address: string) {
  const [time, ampm] = a.time.split(" ");
  let [h, m] = time.split(":").map(Number);
  if (ampm === "PM" && h !== 12) h += 12;
  if (ampm === "AM" && h === 12) h = 0;
  const start = `${a.date.replace(/-/g, "")}T${String(h).padStart(2, "0")}${String(m).padStart(2, "0")}00`;
  const end = `${a.date.replace(/-/g, "")}T${String(h + 1).padStart(2, "0")}${String(m).padStart(2, "0")}00`;
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ESTATELY//Demo//EN", "BEGIN:VEVENT", `UID:${a.id}@estately.demo`, `DTSTART:${start}`, `DTEND:${end}`, `SUMMARY:Property viewing: ${title}`, `LOCATION:${address}`, `DESCRIPTION:${a.kind} viewing booked on ESTATELY (demo)`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
  const el = document.createElement("a");
  el.href = url;
  el.download = `estately-viewing-${a.date}.ics`;
  el.click();
  URL.revokeObjectURL(url);
}

export function BookingForm({ propertyId, initialId, onDone, compact = false }: { propertyId?: string; initialId?: string; onDone?: () => void; compact?: boolean }) {
  const { activeProperties, findProperty, state, user, addAppointment, toast } = useStore();
  const [pid, setPid] = useState(propertyId ?? initialId ?? "");
  const days = useMemo(() => nextDays(14), []);
  const [date, setDate] = useState(ymd(days[0]));
  const [time, setTime] = useState("");
  const [kind, setKind] = useState<Appointment["kind"]>("In person");
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<Appointment | null>(null);
  const prop = pid ? findProperty(pid) : undefined;
  const taken = prop ? takenSlots(prop.id, date, state.appointments) : new Set<string>();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!prop) er.pid = "Please choose a property.";
    if (!time) er.time = "Please pick an available time.";
    if (name.trim().length < 2) er.name = "Please enter your full name.";
    if (!emailOk(email)) er.email = "Please enter a valid email.";
    if (!phoneOk(phone)) er.phone = "Please enter a valid phone number.";
    setErrors(er);
    if (Object.keys(er).length) return;
    const a = addAppointment({ propertyId: prop!.id, date, time, name: name.trim(), email: email.trim(), phone: phone.trim(), message: message.trim(), kind });
    setDone(a);
    toast("success", "Viewing request sent", `${prop!.title}, ${prettyDate(date)} at ${time}`);
  };

  if (done && prop) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/30"><CalendarCheck size={30} /></span>
        <h3 className="mt-5 text-2xl font-bold">Request received!</h3>
        <p className="mt-2 text-sm text-muted">Your {done.kind.toLowerCase()} viewing request has been sent to the agent. You'll get a confirmation shortly.</p>
        <div className="mt-6 flex items-center gap-4 rounded-2xl bg-surface-2 p-3 text-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img(prop.art)} alt="" className="h-16 w-20 rounded-xl object-cover" />
          <div className="min-w-0 text-sm">
            <p className="truncate font-bold">{prop.title}</p>
            <p className="text-muted">{prettyDate(done.date)} · {done.time}</p>
            <p className="text-xs text-muted">Ref #{done.id.slice(3).toUpperCase()}</p>
          </div>
        </div>
        <p className="mt-3"><DemoTag>Demo booking, saved in this browser</DemoTag></p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => icsFor(done, prop.title, prop.address)} className={btn.ghost}><CalendarPlus size={16} /> Add to calendar</button>
          <Link href="/dashboard?tab=appointments" onClick={onDone} className={btn.primary}>View my appointments</Link>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {!propertyId && (
        <Field label="Property" error={errors.pid}>
          <select value={pid} onChange={(e) => { setPid(e.target.value); setTime(""); }} className={input}>
            <option value="">Select a property…</option>
            {activeProperties.map((p) => <option key={p.id} value={p.id}>{p.title} · {CITIES[p.city].name} · {formatPrice(p, true)}</option>)}
          </select>
        </Field>
      )}
      <div>
        <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted"><CalendarDays size={14} /> Date</span>
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {days.map((d) => {
            const v = ymd(d);
            const on = v === date;
            return (
              <button type="button" key={v} onClick={() => { setDate(v); setTime(""); }} className={`flex w-16 shrink-0 flex-col items-center rounded-2xl border py-2.5 transition ${on ? "border-brand-600 bg-brand-600 text-white shadow-md" : "border-line hover:border-brand-500"}`} aria-pressed={on}>
                <span className={`text-[10px] font-bold uppercase ${on ? "text-white/80" : "text-muted"}`}>{d.toLocaleDateString("en-US", { weekday: "short" })}</span>
                <span className="text-lg font-extrabold">{d.getDate()}</span>
                <span className={`text-[10px] ${on ? "text-white/80" : "text-muted"}`}>{d.toLocaleDateString("en-US", { month: "short" })}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted"><Clock size={14} /> Available times</span>
        {!prop ? (
          <p className="rounded-xl bg-surface-2 px-4 py-3 text-sm text-muted">Choose a property to see available times.</p>
        ) : (
          <div className={`grid gap-2 ${compact ? "grid-cols-3" : "grid-cols-3 sm:grid-cols-5"}`}>
            {SLOTS.map((s) => {
              const off = taken.has(s);
              return (
                <button type="button" key={s} disabled={off} onClick={() => setTime(s)} className={`rounded-xl border py-2.5 text-xs font-semibold transition ${time === s ? "border-brand-600 bg-brand-50 text-brand-700 ring-2 ring-brand-500/30 dark:bg-brand-900/30 dark:text-brand-300" : off ? "cursor-not-allowed border-line text-muted/50 line-through" : "border-line hover:border-brand-500"}`} aria-pressed={time === s}>
                  {s}
                </button>
              );
            })}
          </div>
        )}
        {errors.time && <span className="mt-1 block text-xs font-medium text-rose-500">{errors.time}</span>}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {(["In person", "Video tour"] as const).map((k) => (
          <button type="button" key={k} onClick={() => setKind(k)} className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${kind === k ? "border-brand-600 bg-brand-600 text-white" : "border-line text-ink-soft"}`} aria-pressed={kind === k}>
            {k === "In person" ? <Users size={16} /> : <Video size={16} />} {k}
          </button>
        ))}
      </div>
      <div className={`grid gap-4 ${compact ? "" : "sm:grid-cols-2"}`}>
        <Field label="Full name" error={errors.name}><input value={name} onChange={(e) => setName(e.target.value)} className={input} autoComplete="name" placeholder="Your name" /></Field>
        <Field label="Phone" error={errors.phone}><input value={phone} onChange={(e) => setPhone(e.target.value)} className={input} autoComplete="tel" placeholder="+880 1XXX-XXXXXX" /></Field>
        <div className={compact ? "" : "sm:col-span-2"}><Field label="Email" error={errors.email}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} autoComplete="email" placeholder="you@email.com" /></Field></div>
        <div className={compact ? "" : "sm:col-span-2"}><Field label="Message (optional)"><textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} className={input} placeholder="Anything the agent should know?" /></Field></div>
      </div>
      <button className={`${btn.primary} w-full`}><CalendarCheck size={17} /> Request viewing</button>
      <p className="text-center text-[11px] text-muted">Demo booking: requests are stored in this browser and shown in the dashboards. No real agent is contacted.</p>
    </form>
  );
}

export function ContactForm({ agentId, propertyId, kind = "property", onDone, cta = "Send message", defaultMessage = "" }: { agentId?: string; propertyId?: string; kind?: "property" | "agent" | "contact" | "sell"; onDone?: () => void; cta?: string; defaultMessage?: string }) {
  const { user, addInquiry, toast, findProperty } = useStore();
  const p = propertyId ? findProperty(propertyId) : undefined;
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [message, setMessage] = useState(defaultMessage || (p ? `Hi, I'm interested in ${p.title}. Could you share more details?` : ""));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (name.trim().length < 2) er.name = "Please enter your name.";
    if (!emailOk(email)) er.email = "Please enter a valid email.";
    if (phone && !phoneOk(phone)) er.phone = "Please enter a valid phone number.";
    if (message.trim().length < 10) er.message = "Please write at least 10 characters.";
    setErrors(er);
    if (Object.keys(er).length) return;
    addInquiry({ kind, agentId, propertyId: p?.id, name: name.trim(), email: email.trim(), phone: phone.trim(), message: message.trim() });
    toast("success", "Message sent", "An agent will reply soon (demo).");
    setSent(true);
  };

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="py-6 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-600 text-white"><Check size={26} /></span>
        <h3 className="mt-4 text-xl font-bold">Thanks, {name.split(" ")[0]}!</h3>
        <p className="mt-1 text-sm text-muted">Your message is on its way. Typical reply time is under an hour.</p>
        <p className="mt-3"><DemoTag>Demo enquiry, saved in this browser</DemoTag></p>
        <div className="mt-5 flex justify-center gap-2">
          <button onClick={() => { setSent(false); setMessage(""); }} className={btn.smallGhost}>Send another</button>
          {onDone && <button onClick={onDone} className={btn.small}>Close</button>}
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Full name" error={errors.name}><input value={name} onChange={(e) => setName(e.target.value)} className={input} autoComplete="name" placeholder="Your name" /></Field>
      <Field label="Email" error={errors.email}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} autoComplete="email" placeholder="you@email.com" /></Field>
      <Field label="Phone (optional)" error={errors.phone}><input value={phone} onChange={(e) => setPhone(e.target.value)} className={input} autoComplete="tel" placeholder="+1 555 000 0000" /></Field>
      <Field label="Message" error={errors.message}><textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className={input} placeholder="How can we help?" /></Field>
      <button className={`${btn.primary} w-full`}><Send size={16} /> {cta}</button>
    </form>
  );
}

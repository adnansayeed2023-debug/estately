"use client";

import Link from "next/link";
import { Bell, Building2, CalendarCheck, Eye, Heart, LayoutDashboard, MessageSquare, Plus, Settings, UserRound } from "lucide-react";
import { useState } from "react";
import AuthGate from "@/components/AuthGate";
import { AreaChart, BarChart } from "@/components/Charts";
import DashShell, { StatCard, useTab } from "@/components/DashShell";
import { AppointmentTable, InquiryList, PropertyTable } from "@/components/Manage";
import { DemoTag, Field, Stars, btn, input, prettyDate } from "@/components/ui";
import { img } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Badge, Notifications } from "../dashboard/UserDashboard";

const TABS = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
  { id: "listings", label: "My listings", icon: <Building2 size={18} /> },
  { id: "leads", label: "Leads", icon: <MessageSquare size={18} /> },
  { id: "schedule", label: "Viewings", icon: <CalendarCheck size={18} /> },
  { id: "notifications", label: "Notifications", icon: <Bell size={18} /> },
  { id: "profile", label: "Agent profile", icon: <Settings size={18} /> },
];

export default function AgentDashboard() {
  return <AuthGate roles={["agent", "admin"]}><Inner /></AuthGate>;
}

function Inner() {
  const [tab, setTab] = useTab(TABS, "/agent");
  const { user, findAgent } = useStore();
  const agent = findAgent(user?.agentId ?? "a1");
  if (!agent) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Your agent profile is pending</h1>
        <p className="mt-2 text-muted">New agent accounts are linked to a profile by an admin. In this demo, log in as agent@estately.demo to explore the agent portal.</p>
        <Link href="/dashboard" className={`${btn.primary} mt-6`}>Go to my dashboard</Link>
      </div>
    );
  }
  return (
    <DashShell tabs={TABS} current={tab} onTab={setTab} title="Agent portal" badge={<p className="mt-1 truncate text-lg font-bold">{agent.name}</p>}>
      {tab === "overview" && <Overview agentId={agent.id} onTab={setTab} />}
      {tab === "listings" && <><H t="My listings" s="Add, edit, feature or update the status of your properties." /><PropertyTable agentId={agent.id} /></>}
      {tab === "leads" && <Leads agentId={agent.id} />}
      {tab === "schedule" && <Schedule agentId={agent.id} />}
      {tab === "notifications" && <Notifications />}
      {tab === "profile" && <Profile agentId={agent.id} />}
    </DashShell>
  );
}

const H = ({ t, s }: { t: string; s?: string }) => <div className="mb-6"><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t}</h1>{s && <p className="mt-1 text-sm text-muted">{s}</p>}</div>;

function Overview({ agentId, onTab }: { agentId: string; onTab: (t: string) => void }) {
  const { properties, state, findAgent, findProperty } = useStore();
  const a = findAgent(agentId)!;
  const mine = properties.filter((p) => p.agentId === agentId);
  const ids = new Set(mine.map((p) => p.id));
  const leads = state.inquiries.filter((i) => i.agentId === agentId || (i.propertyId && ids.has(i.propertyId)));
  const visits = state.appointments.filter((x) => ids.has(x.propertyId));
  const upcoming = visits.filter((v) => v.status === "pending" || v.status === "confirmed").sort((x, y) => x.date.localeCompare(y.date));
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Good day,</p>
          <h1 className="text-3xl font-extrabold tracking-tight">{a.name}</h1>
          <p className="mt-1 flex items-center gap-2 text-sm"><Stars value={a.rating} size={13} /> {a.rating.toFixed(1)} <DemoTag>Demo rating</DemoTag></p>
        </div>
        <button onClick={() => onTab("listings")} className={btn.primary}><Plus size={16} /> Add listing</button>
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={<Building2 size={20} />} label="Active listings" value={mine.filter((p) => p.status === "active").length} tint="bg-brand-50 text-brand-600 dark:bg-brand-900/30" />
        <StatCard icon={<MessageSquare size={20} />} label="New leads" value={leads.filter((l) => l.status === "new").length} tint="bg-gold-100 text-gold-700 dark:bg-gold-500/15" delay={0.05} />
        <StatCard icon={<CalendarCheck size={20} />} label="Upcoming viewings" value={upcoming.length} tint="bg-sky-50 text-sky-600 dark:bg-sky-500/15" delay={0.1} />
        <StatCard icon={<Eye size={20} />} label="Listing views" value={mine.reduce((s, p) => s + p.views, 0).toLocaleString()} tint="bg-rose-50 text-rose-500 dark:bg-rose-500/15" delay={0.15} sub="+12% this month (demo)" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="card p-6">
          <div className="mb-2 flex items-center justify-between"><h2 className="font-bold">Views & enquiries, last 6 months</h2><DemoTag>Demo stats</DemoTag></div>
          <AreaChart labels={["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]} series={[{ name: "Views", color: "#059669", values: [820, 940, 1100, 1040, 1380, 1620] }, { name: "Enquiries x10", color: "#C5A044", values: [180, 260, 240, 310, 380, 460] }]} />
        </div>
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Next viewings</h2><button onClick={() => onTab("schedule")} className="text-sm font-semibold text-brand-700 dark:text-brand-400">All</button></div>
          {upcoming.length ? (
            <ul className="space-y-3">
              {upcoming.slice(0, 4).map((v) => (
                <li key={v.id} className="flex items-center gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-center text-[10px] font-bold leading-tight text-brand-700 dark:bg-brand-900/30">{prettyDate(v.date).split(" ").slice(1, 3).join(" ")}</span>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{v.name}</p><p className="truncate text-xs text-muted">{findProperty(v.propertyId)?.title} · {v.time}</p></div>
                  <Badge s={v.status} />
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">No upcoming viewings.</p>}
        </div>
      </div>
      <div className="card mt-6 p-6">
        <h2 className="mb-4 font-bold">Your top listings by views</h2>
        <BarChart data={[...mine].sort((x, y) => y.views - x.views).slice(0, 6).map((p) => ({ label: p.title.split(" ")[0], value: p.views }))} />
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {mine.slice(0, 3).map((p) => (
            <Link key={p.id} href={`/properties/${p.slug}`} className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3 hover:bg-surface-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(p.art)} alt="" className="h-12 w-14 rounded-lg object-cover" />
              <div className="min-w-0"><p className="truncate text-sm font-bold">{p.title}</p><p className="flex items-center gap-2 text-xs text-muted"><Eye size={12} /> {p.views} <Heart size={12} /> {p.saves}</p></div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

function Leads({ agentId }: { agentId: string }) {
  const { properties, state } = useStore();
  const ids = new Set(properties.filter((p) => p.agentId === agentId).map((p) => p.id));
  const leads = state.inquiries.filter((i) => i.agentId === agentId || (i.propertyId && ids.has(i.propertyId)));
  return <><H t="Leads & enquiries" s="Messages from buyers, renters and sellers." /><InquiryList list={leads} /></>;
}

function Schedule({ agentId }: { agentId: string }) {
  const { properties, state } = useStore();
  const ids = new Set(properties.filter((p) => p.agentId === agentId).map((p) => p.id));
  return <><H t="Viewing schedule" s="Confirm, complete or cancel viewing requests for your listings." /><AppointmentTable list={state.appointments.filter((a) => ids.has(a.propertyId))} /></>;
}

function Profile({ agentId }: { agentId: string }) {
  const { findAgent, saveAgent, toast } = useStore();
  const a = findAgent(agentId)!;
  const [f, setF] = useState({ title: a.title, phone: a.phone, bio: a.bio, specialties: a.specialties.join(", "), languages: a.languages.join(", ") });
  return (
    <>
      <H t="Agent profile" s="This information appears on your public profile page." />
      <form onSubmit={(e) => { e.preventDefault(); saveAgent({ id: a.id, title: f.title, phone: f.phone, bio: f.bio, specialties: f.specialties.split(",").map((s) => s.trim()).filter(Boolean), languages: f.languages.split(",").map((s) => s.trim()).filter(Boolean) }); toast("success", "Profile updated"); }} className="card max-w-2xl space-y-4 p-6">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={a.custom ? "/art/people/u4.svg" : `/art/agents/${a.slug}.svg`} alt="" className="h-16 w-16 rounded-2xl" />
          <div><p className="text-lg font-bold">{a.name}</p><Link href={`/agents/${a.slug}`} className="text-sm font-semibold text-brand-700 dark:text-brand-400">View public profile</Link></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Professional title"><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={input} /></Field>
          <Field label="Phone"><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} className={input} /></Field>
        </div>
        <Field label="Bio"><textarea rows={4} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} className={input} /></Field>
        <Field label="Specialties" hint="Comma separated"><input value={f.specialties} onChange={(e) => setF({ ...f, specialties: e.target.value })} className={input} /></Field>
        <Field label="Languages" hint="Comma separated"><input value={f.languages} onChange={(e) => setF({ ...f, languages: e.target.value })} className={input} /></Field>
        <button className={btn.primary}><UserRound size={16} /> Save profile</button>
      </form>
    </>
  );
}

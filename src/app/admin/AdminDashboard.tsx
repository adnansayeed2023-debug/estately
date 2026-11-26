"use client";

import Link from "next/link";
import { Activity as ActivityIcon, BadgeDollarSign, Building2, CalendarCheck, Check, CheckCircle2, Edit3, Home, KeyRound, LayoutDashboard, MessageSquare, Plus, RotateCcw, Settings, ShieldCheck, Tag, UserCog, Users } from "lucide-react";
import { useState } from "react";
import AuthGate from "@/components/AuthGate";
import { AreaChart, BarChart, Donut } from "@/components/Charts";
import DashShell, { StatCard, useTab } from "@/components/DashShell";
import { AppointmentTable, InquiryList, PropertyTable } from "@/components/Manage";
import { DemoTag, Field, Modal, Stars, btn, input, timeAgo } from "@/components/ui";
import { CITIES, TYPES, type CityId } from "@/lib/data";
import { useStore, type AgentRecord, type Role } from "@/lib/store";
import { Badge, Toggle } from "../dashboard/UserDashboard";

const TABS = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
  { id: "properties", label: "Properties", icon: <Building2 size={18} /> },
  { id: "agents", label: "Agents", icon: <UserCog size={18} /> },
  { id: "users", label: "Users", icon: <Users size={18} /> },
  { id: "appointments", label: "Appointments", icon: <CalendarCheck size={18} /> },
  { id: "inquiries", label: "Inquiries", icon: <MessageSquare size={18} /> },
  { id: "settings", label: "Settings", icon: <Settings size={18} /> },
];

export default function AdminDashboard() {
  return <AuthGate roles={["admin"]}><Inner /></AuthGate>;
}

function Inner() {
  const [tab, setTab] = useTab(TABS, "/admin");
  const { state } = useStore();
  const newQ = state.inquiries.filter((i) => i.status === "new").length;
  const pend = state.appointments.filter((a) => a.status === "pending").length;
  const tabs = TABS.map((t) => (t.id === "inquiries" && newQ ? { ...t, label: `Inquiries (${newQ})` } : t.id === "appointments" && pend ? { ...t, label: `Appointments (${pend})` } : t));
  return (
    <DashShell tabs={tabs} current={tab} onTab={setTab} title="Admin console" badge={<p className="mt-1 flex items-center gap-2 text-lg font-bold"><ShieldCheck size={18} className="text-gold-400" /> ESTATELY HQ</p>}>
      {tab === "overview" && <Overview onTab={setTab} />}
      {tab === "properties" && <><H t="Property management" s="Add, edit, delete, feature and update listing status." /><PropertyTable /></>}
      {tab === "agents" && <Agents />}
      {tab === "users" && <UsersTab />}
      {tab === "appointments" && <><H t="Appointments" s="All viewing requests across the platform." /><AppointmentTable list={state.appointments} /></>}
      {tab === "inquiries" && <><H t="Customer inquiries" s="Property, agent, valuation and contact enquiries." /><InquiryList list={state.inquiries} /></>}
      {tab === "settings" && <SettingsTab />}
    </DashShell>
  );
}

const H = ({ t, s, action }: { t: string; s?: string; action?: React.ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t}</h1>{s && <p className="mt-1 text-sm text-muted">{s}</p>}</div>{action}</div>
);

const actIcon = { listing: <Building2 size={15} />, appointment: <CalendarCheck size={15} />, inquiry: <MessageSquare size={15} />, user: <Users size={15} />, agent: <UserCog size={15} />, sale: <BadgeDollarSign size={15} /> };

function Overview({ onTab }: { onTab: (t: string) => void }) {
  const { properties, agents, state } = useStore();
  const active = properties.filter((p) => p.status === "active");
  const sold = properties.filter((p) => p.status === "sold").length + 184; // + historical demo sales
  const rentals = properties.filter((p) => p.mode === "rent").length;
  const byType = TYPES.map((t, i) => ({ label: t.plural, value: properties.filter((p) => p.type === t.id).length, color: ["#059669", "#17212b", "#C5A044", "#34d399", "#6b7682", "#d6b768"][i] })).filter((x) => x.value);
  const byCity = (Object.keys(CITIES) as CityId[]).map((c) => ({ label: CITIES[c].name.replace("New York", "NYC"), value: state.inquiries.filter((i) => { const p = properties.find((x) => x.id === i.propertyId); return p?.city === c; }).length * 6 + properties.filter((p) => p.city === c).length * 9 }));
  return (
    <>
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/p/palm-signature-villa-1.svg" alt="" className="absolute inset-y-0 right-0 hidden w-1/2 object-cover opacity-60 [mask-image:linear-gradient(90deg,transparent,black_40%)] md:block" />
        <div className="relative max-w-lg">
          <p className="text-sm font-semibold text-gold-400">Property management dashboard</p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">Manage your portfolio</h1>
          <p className="mt-2 text-white/70">Listings, agents, clients and viewings in one place. All figures are demo data stored in this browser.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={() => onTab("properties")} className={btn.gold}><Plus size={16} /> Add new property</button>
            <button onClick={() => onTab("appointments")} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-semibold hover:bg-white/10"><CalendarCheck size={16} /> Review viewings</button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-6">
        <StatCard icon={<Building2 size={20} />} label="Total properties" value={properties.length} tint="bg-brand-50 text-brand-600 dark:bg-brand-900/30" />
        <StatCard icon={<CheckCircle2 size={20} />} label="Active listings" value={active.length} tint="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15" delay={0.04} />
        <StatCard icon={<Tag size={20} />} label="Sold properties" value={sold} tint="bg-gold-100 text-gold-700 dark:bg-gold-500/15" delay={0.08} sub="incl. 184 historical" />
        <StatCard icon={<KeyRound size={20} />} label="Rental properties" value={rentals} tint="bg-sky-50 text-sky-600 dark:bg-sky-500/15" delay={0.12} />
        <StatCard icon={<UserCog size={20} />} label="Total agents" value={agents.filter((a) => a.active).length} tint="bg-violet-50 text-violet-600 dark:bg-violet-500/15" delay={0.16} />
        <StatCard icon={<MessageSquare size={20} />} label="Customer inquiries" value={state.inquiries.length} tint="bg-rose-50 text-rose-500 dark:bg-rose-500/15" delay={0.2} sub={`${state.inquiries.filter((i) => i.status === "new").length} new`} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="card p-6">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold">Revenue overview</h2><p className="text-xs text-muted">Commission income, thousands USD</p></div><DemoTag>Demo stats</DemoTag></div>
          <p className="mb-2 text-3xl font-extrabold">$1.24M <span className="text-sm font-semibold text-brand-600">+18.4%</span></p>
          <AreaChart labels={["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]} series={[{ name: "Sales", color: "#059669", values: [142, 168, 155, 190, 214, 236] }, { name: "Rentals", color: "#C5A044", values: [38, 44, 41, 52, 58, 63] }]} />
        </div>
        <div className="card p-6">
          <h2 className="mb-1 font-bold">Listings by type</h2>
          <p className="mb-5 text-xs text-muted">Live from current listings</p>
          <Donut parts={byType} size={150} />
        </div>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="card p-6">
          <div className="mb-5 flex items-center justify-between"><h2 className="font-bold">Demand by city</h2><DemoTag>Demo index</DemoTag></div>
          <BarChart data={byCity} />
        </div>
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Recent activity</h2><ActivityIcon size={18} className="text-muted" /></div>
          <ul className="space-y-4">
            {state.activity.slice(0, 7).map((a) => (
              <li key={a.id} className="flex gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface-3 text-brand-600">{actIcon[a.kind]}</span>
                <div className="min-w-0"><p className="text-sm font-medium">{a.text}</p><p className="text-xs text-muted">{timeAgo(a.at)}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

function AgentForm({ a, onDone }: { a?: AgentRecord; onDone: () => void }) {
  const { saveAgent, toast } = useStore();
  const [f, setF] = useState({ name: a?.name ?? "", title: a?.title ?? "Property Consultant", email: a?.email ?? "", phone: a?.phone ?? "", cities: a?.cities ?? (["dhaka"] as CityId[]), years: String(a?.years ?? 1), bio: a?.bio ?? "" });
  const [err, setErr] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (f.name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(f.email)) return setErr("Please add a name and a valid email.");
        if (!f.cities.length) return setErr("Choose at least one city.");
        saveAgent({ id: a?.id, name: f.name.trim(), title: f.title, email: f.email, phone: f.phone, cities: f.cities, years: +f.years || 1, bio: f.bio || undefined });
        toast("success", a ? "Agent updated" : "Agent added", f.name);
        onDone();
      }}
      className="space-y-4"
      noValidate
    >
      <h2 className="pr-8 text-xl font-bold">{a ? "Edit agent" : "Add agent"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={input} /></Field>
        <Field label="Title"><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={input} /></Field>
        <Field label="Email"><input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={input} /></Field>
        <Field label="Phone"><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} className={input} /></Field>
        <Field label="Years of experience"><input inputMode="numeric" value={f.years} onChange={(e) => setF({ ...f, years: e.target.value.replace(/\D/g, "") })} className={input} /></Field>
      </div>
      <div>
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">Cities</span>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CITIES) as CityId[]).map((c) => {
            const on = f.cities.includes(c);
            return <button type="button" key={c} onClick={() => setF({ ...f, cities: on ? f.cities.filter((x) => x !== c) : [...f.cities, c] })} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${on ? "border-brand-600 bg-brand-600 text-white" : "border-line"}`} aria-pressed={on}>{CITIES[c].name}</button>;
          })}
        </div>
      </div>
      <Field label="Bio"><textarea rows={3} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} className={input} /></Field>
      {err && <p className="text-sm font-medium text-rose-500">{err}</p>}
      <button className={btn.primary}><Check size={16} /> {a ? "Save agent" : "Add agent"}</button>
    </form>
  );
}

function Agents() {
  const { agents, properties, saveAgent, toast } = useStore();
  const [edit, setEdit] = useState<AgentRecord | null | "new">(null);
  return (
    <>
      <H t="Manage agents" s="Edit profiles, add new agents or deactivate accounts." action={<button onClick={() => setEdit("new")} className={btn.primary}><Plus size={16} /> Add agent</button>} />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-surface-2 text-left text-xs uppercase tracking-wider text-muted"><tr><th className="p-4">Agent</th><th className="p-4">Cities</th><th className="p-4">Listings</th><th className="p-4">Rating (demo)</th><th className="p-4">Active</th><th className="p-4 text-right">Edit</th></tr></thead>
          <tbody className="divide-y divide-line">
            {agents.map((a) => (
              <tr key={a.id} className={a.active ? "" : "opacity-60"}>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={a.custom ? "/art/people/u4.svg" : `/art/agents/${a.slug}.svg`} alt="" className="h-10 w-10 rounded-xl" />
                    <div><Link href={`/agents/${a.slug}`} className="font-bold hover:text-brand-700">{a.name}</Link><p className="text-xs text-muted">{a.title}</p></div>
                  </div>
                </td>
                <td className="p-4 text-ink-soft">{a.cities.map((c) => CITIES[c].name).join(", ")}</td>
                <td className="p-4 font-semibold">{properties.filter((p) => p.agentId === a.id).length}</td>
                <td className="p-4"><span className="flex items-center gap-1.5"><Stars value={a.rating} size={12} /> {a.rating.toFixed(1)}</span></td>
                <td className="p-4"><div className="w-12"><Toggle label="" on={a.active} set={() => { saveAgent({ id: a.id, active: !a.active }); toast("info", a.active ? "Agent deactivated" : "Agent activated", a.name); }} /></div></td>
                <td className="p-4 text-right"><button onClick={() => setEdit(a)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-brand-50 hover:text-brand-700 ml-auto" aria-label={`Edit ${a.name}`}><Edit3 size={16} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} label="Agent form" wide>
        {edit && <AgentForm a={edit === "new" ? undefined : edit} onDone={() => setEdit(null)} />}
      </Modal>
    </>
  );
}

function UsersTab() {
  const { state, user, setAccount, toast } = useStore();
  const [q, setQ] = useState("");
  const list = state.accounts.filter((a) => `${a.name} ${a.email}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <H t="Manage users" s="Change roles or suspend accounts. Your own admin account is locked." />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email" className={`${input} mb-4 sm:max-w-sm`} aria-label="Search users" />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-surface-2 text-left text-xs uppercase tracking-wider text-muted"><tr><th className="p-4">User</th><th className="p-4">Joined</th><th className="p-4">Role</th><th className="p-4">Status</th><th className="p-4 text-right">Action</th></tr></thead>
          <tbody className="divide-y divide-line">
            {list.map((a) => {
              const self = a.email === user?.email;
              return (
                <tr key={a.email}>
                  <td className="p-4"><div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={a.avatar} alt="" className="h-9 w-9 rounded-full" /><div><p className="font-bold">{a.name}{self && <span className="ml-1 text-xs text-muted">(you)</span>}</p><p className="text-xs text-muted">{a.email}</p></div></div></td>
                  <td className="p-4 text-muted">{timeAgo(a.joined)}</td>
                  <td className="p-4">
                    <select value={a.role} disabled={self} onChange={(e) => { setAccount(a.email, { role: e.target.value as Role }); toast("success", "Role updated", `${a.name} is now ${e.target.value}`); }} className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold capitalize disabled:opacity-50" aria-label={`Role for ${a.name}`}>
                      {["user", "agent", "admin"].map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="p-4"><Badge s={a.status} /></td>
                  <td className="p-4 text-right">{!self && <button onClick={() => { const s = a.status === "active" ? "suspended" : "active"; setAccount(a.email, { status: s }); toast("info", s === "active" ? "User reactivated" : "User suspended", a.name); }} className={btn.smallGhost}>{a.status === "active" ? "Suspend" : "Reactivate"}</button>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

function SettingsTab() {
  const { resetDemo, toast, state } = useStore();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <H t="Settings" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-bold">Demo data</h2>
          <p className="mt-2 text-sm text-muted">Everything (accounts, listings you added, bookings, favourites) lives in this browser&apos;s localStorage. Reset restores the original sample data.</p>
          <ul className="mt-4 space-y-1 text-sm text-ink-soft">
            <li>Accounts: <b>{state.accounts.length}</b></li>
            <li>Added listings: <b>{state.customProperties.length}</b> · Edited: <b>{Object.keys(state.edits).length}</b> · Deleted: <b>{state.deleted.length}</b></li>
            <li>Newsletter subscribers: <b>{state.newsletter.length}</b></li>
          </ul>
          <button onClick={() => setConfirm(true)} className={`${btn.ghost} mt-5 !text-rose-600`}><RotateCcw size={16} /> Reset demo data</button>
        </div>
        <div className="card p-6">
          <h2 className="font-bold">Going to production</h2>
          <p className="mt-2 text-sm text-muted">Swap the store actions in <code className="rounded bg-surface-3 px-1">src/lib/store.tsx</code> for API calls to Supabase (auth, Postgres, storage) or another backend. The UI is already split into reusable components.</p>
          <ul className="mt-4 space-y-2 text-sm">
            {["Real authentication and roles", "Database-backed listings and bookings", "Image uploads to cloud storage", "Email and SMS notifications"].map((x) => <li key={x} className="flex items-center gap-2"><Home size={14} className="text-brand-600" /> {x}</li>)}
          </ul>
        </div>
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} label="Reset demo">
        <h2 className="text-xl font-bold">Reset all demo data?</h2>
        <p className="mt-2 text-sm text-muted">This restores sample listings, accounts and bookings, and logs you out.</p>
        <div className="mt-6 flex gap-2">
          <button onClick={() => { resetDemo(); toast("success", "Demo data reset"); setConfirm(false); }} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white"><RotateCcw size={16} /> Reset</button>
          <button onClick={() => setConfirm(false)} className={btn.ghost}>Cancel</button>
        </div>
      </Modal>
    </>
  );
}

"use client";

import Link from "next/link";
import { Bell, Bookmark, CalendarCheck, CalendarX2, Clock, Eye, Heart, History, LayoutDashboard, MessageSquare, Search, Settings, Trash2, UserRound } from "lucide-react";
import { useState } from "react";
import AuthGate from "@/components/AuthGate";
import DashShell, { StatCard, useTab } from "@/components/DashShell";
import { FavoriteGrid } from "@/app/favorites/FavoritesClient";
import { SLOTS, nextDays } from "@/components/Forms";
import PropertyCard from "@/components/PropertyCard";
import { DemoTag, EmptyState, Field, Modal, btn, input, prettyDate, timeAgo } from "@/components/ui";
import { img } from "@/lib/data";
import { useStore, type Appointment } from "@/lib/store";

const TABS = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
  { id: "saved", label: "Saved & favourites", icon: <Heart size={18} /> },
  { id: "recent", label: "Recently viewed", icon: <History size={18} /> },
  { id: "appointments", label: "Appointments", icon: <CalendarCheck size={18} /> },
  { id: "inquiries", label: "My enquiries", icon: <MessageSquare size={18} /> },
  { id: "notifications", label: "Notifications", icon: <Bell size={18} /> },
  { id: "profile", label: "Profile settings", icon: <Settings size={18} /> },
];

export const statusStyle: Record<string, string> = {
  pending: "bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-400",
  confirmed: "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300",
  completed: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  cancelled: "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
  new: "bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-400",
  replied: "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300",
  closed: "bg-surface-3 text-muted",
  active: "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300",
  sold: "bg-navy text-white dark:bg-white dark:text-navy",
  rented: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  suspended: "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
};
export const Badge = ({ s }: { s: string }) => <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${statusStyle[s] ?? "bg-surface-3"}`}>{s}</span>;

export default function UserDashboard() {
  return (
    <AuthGate>
      <Inner />
    </AuthGate>
  );
}

function Inner() {
  const [tab, setTab] = useTab(TABS, "/dashboard");
  const { user, state } = useStore();
  const unread = state.notifications.filter((n) => !n.read).length;
  const tabs = TABS.map((t) => (t.id === "notifications" && unread ? { ...t, label: `Notifications (${unread})` } : t));
  return (
    <DashShell tabs={tabs} current={tab} onTab={setTab} title="My ESTATELY" badge={<p className="mt-1 truncate text-lg font-bold">{user?.name}</p>}>
      {tab === "overview" && <Overview onTab={setTab} />}
      {tab === "saved" && <Saved />}
      {tab === "recent" && <Recent />}
      {tab === "appointments" && <Appointments />}
      {tab === "inquiries" && <Inquiries />}
      {tab === "notifications" && <Notifications />}
      {tab === "profile" && <Profile />}
    </DashShell>
  );
}

function Head({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>{sub && <p className="mt-1 text-sm text-muted">{sub}</p>}</div>
      {action}
    </div>
  );
}

function Overview({ onTab }: { onTab: (t: string) => void }) {
  const { user, state, findProperty } = useStore();
  const mine = state.appointments.filter((a) => a.userEmail === user?.email);
  const upcoming = mine.filter((a) => a.status !== "cancelled" && a.status !== "completed").sort((a, b) => a.date.localeCompare(b.date));
  const enquiries = state.inquiries.filter((i) => i.userEmail === user?.email);
  return (
    <>
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-brand-700 to-brand-900 p-6 text-white sm:p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/p/bashundhara-modern-family-house-1.svg" alt="" className="absolute inset-y-0 right-0 hidden w-1/2 object-cover opacity-40 [mask-image:linear-gradient(90deg,transparent,black)] md:block" />
        <div className="relative">
          <p className="text-sm text-gold-400">Welcome back</p>
          <h1 className="mt-1 text-3xl font-extrabold">Hello, {user?.name.split(" ")[0]} 👋</h1>
          <p className="mt-2 max-w-md text-white/75">You have {upcoming.length} upcoming {upcoming.length === 1 ? "viewing" : "viewings"} and {state.favorites.length} saved homes.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/properties" className={btn.gold}><Search size={16} /> Find properties</Link>
            <Link href="/schedule" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-semibold hover:bg-white/10"><CalendarCheck size={16} /> Book a viewing</Link>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={<Heart size={20} />} label="Favourites" value={state.favorites.length} tint="bg-rose-50 text-rose-500 dark:bg-rose-500/15" />
        <StatCard icon={<Bookmark size={20} />} label="Saved searches" value={state.savedSearches.length} tint="bg-gold-100 text-gold-700 dark:bg-gold-500/15" delay={0.05} />
        <StatCard icon={<CalendarCheck size={20} />} label="Appointments" value={mine.length} tint="bg-brand-50 text-brand-600 dark:bg-brand-900/30" delay={0.1} />
        <StatCard icon={<MessageSquare size={20} />} label="Enquiries" value={enquiries.length} tint="bg-sky-50 text-sky-600 dark:bg-sky-500/15" delay={0.15} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Upcoming viewings</h2><button onClick={() => onTab("appointments")} className="text-sm font-semibold text-brand-700 dark:text-brand-400">See all</button></div>
          {upcoming.length ? (
            <ul className="space-y-3">
              {upcoming.slice(0, 3).map((a) => {
                const p = findProperty(a.propertyId);
                return (
                  <li key={a.id} className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p && <img src={img(p.art)} alt="" className="h-14 w-16 rounded-xl object-cover" />}
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{p?.title}</p><p className="text-xs text-muted">{prettyDate(a.date)} · {a.time} · {a.kind}</p></div>
                    <Badge s={a.status} />
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-sm text-muted">No upcoming viewings. <Link href="/schedule" className="font-semibold text-brand-700">Book one</Link></p>}
        </div>
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Latest notifications</h2><button onClick={() => onTab("notifications")} className="text-sm font-semibold text-brand-700 dark:text-brand-400">See all</button></div>
          <ul className="space-y-3">
            {state.notifications.slice(0, 4).map((n) => (
              <li key={n.id} className="flex gap-3">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-line" : "bg-brand-500"}`} />
                <div><p className="text-sm font-semibold">{n.title}</p><p className="text-xs text-muted">{timeAgo(n.at)}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

function Saved() {
  const { state, removeSearch, toggleSearchAlerts } = useStore();
  return (
    <>
      <Head title="Saved searches" sub="Get notified when new listings match (demo alerts)." />
      {state.savedSearches.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {state.savedSearches.map((s) => (
            <div key={s.id} className="card flex items-center gap-3 p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold-100 text-gold-700 dark:bg-gold-500/15"><Bookmark size={18} /></span>
              <div className="min-w-0 flex-1">
                <Link href={`/properties?${s.query}`} className="block truncate text-sm font-bold hover:text-brand-700">{s.label}</Link>
                <p className="text-xs text-muted">Saved {timeAgo(s.createdAt)}</p>
              </div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-muted"><input type="checkbox" checked={s.alerts} onChange={() => toggleSearchAlerts(s.id)} className="h-4 w-4 accent-brand-600" /> Alerts</label>
              <button onClick={() => removeSearch(s.id)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-rose-50 hover:text-rose-600" aria-label="Delete saved search"><Trash2 size={15} /></button>
            </div>
          ))}
        </div>
      ) : <p className="card p-5 text-sm text-muted">No saved searches. Use “Save search” on the listings page.</p>}
      <div className="mt-10"><Head title="Favourite listings" /></div>
      <FavoriteGrid />
    </>
  );
}

function Recent() {
  const { state, findProperty, clearRecent } = useStore();
  const list = state.recent.map((s) => findProperty(s)).filter((p): p is NonNullable<typeof p> => !!p);
  return (
    <>
      <Head title="Recently viewed" sub="Properties you opened on this device." action={list.length > 0 && <button onClick={clearRecent} className={btn.smallGhost}><Trash2 size={14} /> Clear history</button>} />
      {list.length ? <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{list.map((p) => <PropertyCard key={p.id} p={p} />)}</div> : <EmptyState icon={<Eye size={24} />} title="Nothing here yet" body="Properties you view will appear here." action={<Link href="/properties" className={btn.primary}>Browse properties</Link>} />}
    </>
  );
}

function Appointments() {
  const { user, state, findProperty, setAppointmentStatus, rescheduleAppointment, toast } = useStore();
  const [filter, setFilter] = useState("all");
  const [edit, setEdit] = useState<Appointment | null>(null);
  const mine = state.appointments.filter((a) => a.userEmail === user?.email && (filter === "all" || a.status === filter)).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <Head title="Appointment requests" sub="Track, reschedule or cancel your viewings." action={<Link href="/schedule" className={btn.small}><CalendarCheck size={14} /> New request</Link>} />
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        {["all", "pending", "confirmed", "completed", "cancelled"].map((f) => <button key={f} onClick={() => setFilter(f)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold capitalize ${filter === f ? "bg-navy text-white dark:bg-brand-600" : "border border-line text-ink-soft"}`}>{f}</button>)}
      </div>
      {mine.length === 0 ? <EmptyState icon={<CalendarCheck size={24} />} title="No appointments" body="Book a viewing from any property page." /> : (
        <div className="space-y-3">
          {mine.map((a) => {
            const p = findProperty(a.propertyId);
            const open = a.status === "pending" || a.status === "confirmed";
            return (
              <div key={a.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p && <img src={img(p.art)} alt="" className="h-20 w-full rounded-xl object-cover sm:w-28" />}
                <div className="min-w-0 flex-1">
                  <Link href={p ? `/properties/${p.slug}` : "#"} className="font-bold hover:text-brand-700">{p?.title ?? "Removed listing"}</Link>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-muted"><span className="flex items-center gap-1"><CalendarCheck size={14} /> {prettyDate(a.date)}</span><span className="flex items-center gap-1"><Clock size={14} /> {a.time}</span><span>{a.kind}</span></p>
                  {a.message && <p className="mt-1 truncate text-xs text-muted">“{a.message}”</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Badge s={a.status} />
                  {open && <button onClick={() => setEdit(a)} className={btn.smallGhost}>Reschedule</button>}
                  {open && <button onClick={() => { setAppointmentStatus(a.id, "cancelled"); toast("info", "Viewing cancelled"); }} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-rose-50 hover:text-rose-600" aria-label="Cancel viewing"><CalendarX2 size={16} /></button>}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} label="Reschedule viewing">
        {edit && <Reschedule a={edit} onSave={(d, t) => { rescheduleAppointment(edit.id, d, t); toast("success", "Viewing rescheduled", `${prettyDate(d)} at ${t}. Awaiting agent confirmation.`); setEdit(null); }} />}
      </Modal>
    </>
  );
}

function Reschedule({ a, onSave }: { a: Appointment; onSave: (d: string, t: string) => void }) {
  const days = nextDays(14).map((d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  const [d, setD] = useState(days.includes(a.date) ? a.date : days[0]);
  const [t, setT] = useState(a.time);
  return (
    <div>
      <h2 className="text-xl font-bold">Reschedule viewing</h2>
      <div className="mt-5 space-y-4">
        <Field label="New date"><select value={d} onChange={(e) => setD(e.target.value)} className={input}>{days.map((x) => <option key={x} value={x}>{prettyDate(x)}</option>)}</select></Field>
        <Field label="New time"><select value={t} onChange={(e) => setT(e.target.value)} className={input}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <button onClick={() => onSave(d, t)} className={`${btn.primary} w-full`}>Save new time</button>
      </div>
    </div>
  );
}

function Inquiries() {
  const { user, state, findProperty, findAgent } = useStore();
  const mine = state.inquiries.filter((i) => i.userEmail === user?.email);
  return (
    <>
      <Head title="My enquiries" sub="Messages you've sent to agents." />
      {mine.length === 0 ? <EmptyState icon={<MessageSquare size={24} />} title="No enquiries yet" body="Use “Contact Agent” on any property." /> : (
        <div className="space-y-3">
          {mine.map((i) => {
            const p = i.propertyId ? findProperty(i.propertyId) : undefined;
            const ag = i.agentId ? findAgent(i.agentId) : undefined;
            return (
              <div key={i.id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">{p ? p.title : i.kind === "sell" ? "Valuation request" : "General enquiry"}</p>
                  <Badge s={i.status} />
                </div>
                <p className="mt-1 text-xs text-muted">To {ag?.name ?? "ESTATELY team"} · {timeAgo(i.createdAt)}</p>
                <p className="mt-3 text-sm text-ink-soft">{i.message}</p>
                {i.status === "replied" && <p className="mt-3 rounded-xl bg-brand-50 p-3 text-sm text-brand-800 dark:bg-brand-900/30 dark:text-brand-200"><b>{ag?.name ?? "Agent"}:</b> Thanks for reaching out. Happy to help, let's discuss at the viewing. <DemoTag className="ml-1">Demo reply</DemoTag></p>}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

export function Notifications() {
  const { state, markAllRead, markRead } = useStore();
  return (
    <>
      <Head title="Notification center" action={<button onClick={markAllRead} className={btn.smallGhost}>Mark all as read</button>} />
      {state.notifications.length === 0 ? <EmptyState icon={<Bell size={24} />} title="You're all caught up" body="New alerts will appear here." /> : (
        <ul className="card divide-y divide-line">
          {state.notifications.map((n) => (
            <li key={n.id}>
              <Link href={n.href ?? "#"} onClick={() => markRead(n.id)} className={`flex gap-4 p-5 transition hover:bg-surface-2 ${n.read ? "" : "bg-brand-50/50 dark:bg-brand-900/10"}`}>
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${n.read ? "bg-surface-3 text-muted" : "bg-brand-600 text-white"}`}><Bell size={17} /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">{n.title}</p>
                  <p className="mt-0.5 text-sm text-muted">{n.body}</p>
                  <p className="mt-1 text-xs text-muted">{timeAgo(n.at)}</p>
                </div>
                {!n.read && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500" aria-label="Unread" />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function Profile() {
  const { user, state, updateProfile, setPrefs, changePassword, toast, toggleTheme } = useStore();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [pw, setPw] = useState({ cur: "", next: "" });
  const [pwErr, setPwErr] = useState("");
  const avatars = ["u1", "u2", "u3", "u4", "u5", "u6"].map((a) => `/art/people/${a}.svg`);
  return (
    <>
      <Head title="Profile settings" sub="Changes are saved in this browser (demo)." />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <form onSubmit={(e) => { e.preventDefault(); if (name.trim().length < 2) return toast("error", "Please enter your name"); updateProfile({ name: name.trim(), phone, bio }); toast("success", "Profile updated"); }} className="card space-y-4 p-6">
          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted">Avatar</span>
            <div className="flex flex-wrap gap-2">
              {avatars.map((a) => (
                <button type="button" key={a} onClick={() => updateProfile({ avatar: a })} className={`rounded-full ${user?.avatar === a ? "ring-4 ring-brand-500" : "opacity-70 hover:opacity-100"}`} aria-label="Choose avatar" aria-pressed={user?.avatar === a}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a} alt="" className="h-12 w-12 rounded-full" />
                </button>
              ))}
            </div>
          </div>
          <Field label="Full name"><input value={name} onChange={(e) => setName(e.target.value)} className={input} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email"><input value={user?.email} disabled className={`${input} opacity-60`} /></Field>
            <Field label="Phone"><input value={phone} onChange={(e) => setPhone(e.target.value)} className={input} /></Field>
          </div>
          <Field label="About me"><textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className={input} placeholder="What are you looking for?" /></Field>
          <button className={btn.primary}><UserRound size={16} /> Save profile</button>
        </form>
        <div className="space-y-6">
          <div className="card space-y-4 p-6">
            <h2 className="font-bold">Preferences</h2>
            <Toggle label="Email alerts for saved searches" on={state.prefs.emailAlerts} set={() => setPrefs({ emailAlerts: !state.prefs.emailAlerts })} />
            <Toggle label="SMS reminders before viewings" on={state.prefs.smsAlerts} set={() => setPrefs({ smsAlerts: !state.prefs.smsAlerts })} />
            <Toggle label="Dark mode" on={state.prefs.theme === "dark"} set={toggleTheme} />
            <Toggle label="List view on search page" on={state.prefs.view === "list"} set={() => setPrefs({ view: state.prefs.view === "list" ? "grid" : "list" })} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (pw.next.length < 8) return setPwErr("New password needs at least 8 characters."); const r = changePassword(pw.cur, pw.next); if (!r.ok) return setPwErr(r.error ?? ""); setPwErr(""); setPw({ cur: "", next: "" }); toast("success", "Password changed"); }} className="card space-y-4 p-6">
            <h2 className="font-bold">Change password</h2>
            <Field label="Current password"><input type="password" value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} className={input} autoComplete="current-password" /></Field>
            <Field label="New password" error={pwErr}><input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} className={input} autoComplete="new-password" /></Field>
            <button className={btn.ghost}>Update password</button>
          </form>
        </div>
      </div>
    </>
  );
}

export function Toggle({ label, on, set }: { label: string; on: boolean; set: () => void }) {
  return (
    <button type="button" onClick={set} className="flex w-full items-center justify-between gap-4 text-left text-sm" role="switch" aria-checked={on}>
      <span className="font-medium text-ink-soft">{label}</span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-brand-600" : "bg-line"}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} /></span>
    </button>
  );
}


"use client";

import Link from "next/link";
import { Check, Edit3, Eye, MessageSquare, Plus, Search, Star, Trash2, X } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/app/dashboard/UserDashboard";
import { CITIES, TYPES, formatPrice, img, type CityId, type Mode, type Property, type PropertyType, type Status } from "@/lib/data";
import { useStore, type Appointment, type Inquiry } from "@/lib/store";
import { EmptyState, Field, Modal, btn, input, prettyDate, timeAgo } from "./ui";

/* ---------------- Property form ---------------- */
export function PropertyForm({ initial, lockAgent, onDone }: { initial?: Property; lockAgent?: string; onDone: () => void }) {
  const { saveProperty, agents, toast } = useStore();
  const [f, setF] = useState({
    title: initial?.title ?? "",
    mode: initial?.mode ?? ("buy" as Mode),
    type: initial?.type ?? ("Apartment" as PropertyType),
    price: String(initial?.price ?? ""),
    city: initial?.city ?? ("dhaka" as CityId),
    neighborhood: initial?.neighborhood ?? "",
    address: initial?.address ?? "",
    beds: String(initial?.beds ?? 2),
    baths: String(initial?.baths ?? 2),
    area: String(initial?.area ?? ""),
    yearBuilt: String(initial?.yearBuilt ?? ""),
    floor: initial?.floor ?? "",
    parking: String(initial?.parking ?? 1),
    description: initial?.description.join("\n\n") ?? "",
    features: initial?.features.join(", ") ?? "",
    amenities: initial?.amenities.join(", ") ?? "",
    agentId: lockAgent ?? initial?.agentId ?? "a1",
    status: initial?.status ?? ("active" as Status),
    featured: initial?.featured ?? false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const num = (s: string) => Math.max(0, +s.replace(/[^0-9.]/g, "") || 0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.title.trim().length < 4) er.title = "Title is too short.";
    if (num(f.price) <= 0) er.price = "Enter a price in USD.";
    if (num(f.area) <= 0) er.area = "Enter the area in sq ft.";
    if (f.address.trim().length < 5) er.address = "Enter an address.";
    if (f.neighborhood.trim().length < 2) er.neighborhood = "Enter a neighbourhood.";
    setErrors(er);
    if (Object.keys(er).length) return;
    const list = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
    const coords: Record<CityId, [number, number]> = { dhaka: [23.79, 90.41], sylhet: [24.89, 91.87], dubai: [25.2, 55.27], london: [51.51, -0.12], newyork: [40.73, -73.99] };
    const p = saveProperty({
      id: initial?.id,
      title: f.title.trim(), mode: f.mode, type: f.type, price: num(f.price), city: f.city, neighborhood: f.neighborhood.trim(), address: f.address.trim(),
      beds: num(f.beds), baths: num(f.baths), area: num(f.area), yearBuilt: num(f.yearBuilt) || undefined, floor: f.floor || undefined, parking: num(f.parking),
      description: f.description.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean), features: list(f.features), amenities: list(f.amenities),
      agentId: f.agentId, status: f.status, featured: f.featured,
      ...(initial ? {} : { lat: coords[f.city][0] + (Math.random() - 0.5) * 0.05, lng: coords[f.city][1] + (Math.random() - 0.5) * 0.05 }),
    });
    toast("success", initial ? "Property updated" : "Property added", p.title);
    onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <h2 className="pr-8 text-xl font-bold">{initial ? "Edit property" : "Add new property"}</h2>
      <Field label="Title" error={errors.title}><input value={f.title} onChange={set("title")} className={input} placeholder="e.g. Gulshan Garden Apartment" /></Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Listing"><select value={f.mode} onChange={set("mode")} className={input}><option value="buy">For sale</option><option value="rent">For rent</option></select></Field>
        <Field label="Type"><select value={f.type} onChange={set("type")} className={input}>{TYPES.map((t) => <option key={t.id} value={t.id}>{t.id}</option>)}</select></Field>
        <Field label={`Price (USD${f.mode === "rent" ? "/mo" : ""})`} error={errors.price}><input inputMode="numeric" value={f.price} onChange={set("price")} className={input} /></Field>
        <Field label="City"><select value={f.city} onChange={set("city")} className={input}>{(Object.keys(CITIES) as CityId[]).map((c) => <option key={c} value={c}>{CITIES[c].label}</option>)}</select></Field>
        <Field label="Neighbourhood" error={errors.neighborhood}><input value={f.neighborhood} onChange={set("neighborhood")} className={input} /></Field>
        <Field label="Status"><select value={f.status} onChange={set("status")} className={input}>{["active", "pending", "sold", "rented"].map((s) => <option key={s} value={s}>{s}</option>)}</select></Field>
      </div>
      <Field label="Full address" error={errors.address}><input value={f.address} onChange={set("address")} className={input} /></Field>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
        <Field label="Beds"><input inputMode="numeric" value={f.beds} onChange={set("beds")} className={input} /></Field>
        <Field label="Baths"><input inputMode="numeric" value={f.baths} onChange={set("baths")} className={input} /></Field>
        <div className="col-span-2"><Field label="Area (sq ft)" error={errors.area}><input inputMode="numeric" value={f.area} onChange={set("area")} className={input} /></Field></div>
        <Field label="Parking"><input inputMode="numeric" value={f.parking} onChange={set("parking")} className={input} /></Field>
        <Field label="Year"><input inputMode="numeric" value={f.yearBuilt} onChange={set("yearBuilt")} className={input} /></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Floor (optional)"><input value={f.floor} onChange={set("floor")} className={input} placeholder="e.g. 9th of 12" /></Field>
        <Field label="Agent"><select value={f.agentId} onChange={set("agentId")} disabled={!!lockAgent} className={input}>{agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
      </div>
      <Field label="Description" hint="Separate paragraphs with a blank line."><textarea rows={4} value={f.description} onChange={set("description")} className={input} /></Field>
      <Field label="Features" hint="Comma separated"><input value={f.features} onChange={set("features")} className={input} placeholder="Private terrace, Lake views" /></Field>
      <Field label="Amenities" hint="Comma separated"><input value={f.amenities} onChange={set("amenities")} className={input} placeholder="Gym, Pool, Security" /></Field>
      <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={f.featured} onChange={(e) => setF({ ...f, featured: e.target.checked })} className="h-4 w-4 accent-brand-600" /> Show in featured properties</label>
      {!initial && <p className="rounded-xl bg-surface-2 p-3 text-xs text-muted">New listings get a matching illustrated photo set for their property type (demo).</p>}
      <div className="flex gap-2"><button className={btn.primary}><Check size={16} /> {initial ? "Save changes" : "Add property"}</button><button type="button" onClick={onDone} className={btn.ghost}>Cancel</button></div>
    </form>
  );
}

/* ---------------- Property table ---------------- */
export function PropertyTable({ agentId }: { agentId?: string }) {
  const { properties, findAgent, deleteProperty, setPropertyStatus, toggleFeatured, toast } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [edit, setEdit] = useState<Property | null | "new">(null);
  const [del, setDel] = useState<Property | null>(null);
  const list = properties.filter((p) => (!agentId || p.agentId === agentId) && (status === "all" || p.status === status) && `${p.title} ${p.neighborhood} ${CITIES[p.city].name}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search properties" className={`${input} !pl-10`} aria-label="Search properties" /></div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${input} sm:w-44`} aria-label="Filter by status">{["all", "active", "pending", "sold", "rented"].map((s) => <option key={s} value={s}>{s === "all" ? "All statuses" : s}</option>)}</select>
        <button onClick={() => setEdit("new")} className={btn.primary}><Plus size={16} /> Add new property</button>
      </div>
      {list.length === 0 ? <EmptyState icon={<Search size={24} />} title="No properties" body="Try another search or add a property." /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-surface-2 text-left text-xs uppercase tracking-wider text-muted">
              <tr><th className="p-4">Property</th><th className="p-4">Price</th><th className="p-4">Agent</th><th className="p-4">Status</th><th className="p-4">Views</th><th className="p-4 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((p) => (
                <tr key={p.id} className="hover:bg-surface-2/60">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img(p.art)} alt="" className="h-12 w-16 rounded-lg object-cover" />
                      <div className="min-w-0">
                        <Link href={`/properties/${p.slug}`} className="block max-w-[240px] truncate font-bold hover:text-brand-700">{p.title}</Link>
                        <p className="text-xs text-muted">{p.type} · {p.neighborhood}, {CITIES[p.city].name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-semibold">{formatPrice(p, true)}</td>
                  <td className="p-4 text-ink-soft">{findAgent(p.agentId)?.name ?? "—"}</td>
                  <td className="p-4">
                    <select value={p.status} onChange={(e) => { setPropertyStatus(p.id, e.target.value as Status); toast("success", `Marked ${e.target.value}`, p.title); }} className={`rounded-full border-0 px-2.5 py-1 text-[11px] font-bold capitalize outline-none ${p.status === "active" ? "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300" : p.status === "sold" ? "bg-navy text-white" : p.status === "rented" ? "bg-sky-50 text-sky-700" : "bg-gold-100 text-gold-700"}`} aria-label={`Status of ${p.title}`}>
                      {["active", "pending", "sold", "rented"].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="p-4 text-muted"><span className="flex items-center gap-1"><Eye size={14} /> {p.views.toLocaleString()}</span></td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => toggleFeatured(p.id)} className={`grid h-8 w-8 place-items-center rounded-full ${p.featured ? "text-gold-500" : "text-muted"} hover:bg-gold-100`} aria-label={p.featured ? "Unfeature" : "Feature"} title={p.featured ? "Featured" : "Mark as featured"}><Star size={16} className={p.featured ? "fill-gold-500" : ""} /></button>
                      <button onClick={() => setEdit(p)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-brand-50 hover:text-brand-700" aria-label={`Edit ${p.title}`}><Edit3 size={16} /></button>
                      <button onClick={() => setDel(p)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${p.title}`}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} label="Property form" wide>
        {edit && <PropertyForm initial={edit === "new" ? undefined : edit} lockAgent={agentId} onDone={() => setEdit(null)} />}
      </Modal>
      <Modal open={!!del} onClose={() => setDel(null)} label="Delete property">
        {del && (
          <div>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600"><Trash2 /></span>
            <h2 className="mt-4 text-xl font-bold">Delete “{del.title}”?</h2>
            <p className="mt-2 text-sm text-muted">The listing is removed from search, favourites and compare. Use “Reset demo” in settings to restore sample data.</p>
            <div className="mt-6 flex gap-2">
              <button onClick={() => { deleteProperty(del.id); toast("info", "Property deleted", del.title); setDel(null); }} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white hover:bg-rose-700"><Trash2 size={16} /> Delete</button>
              <button onClick={() => setDel(null)} className={btn.ghost}>Cancel</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

/* ---------------- Appointments ---------------- */
export function AppointmentTable({ list }: { list: Appointment[] }) {
  const { findProperty, setAppointmentStatus, toast } = useStore();
  const [filter, setFilter] = useState("all");
  const rows = list.filter((a) => filter === "all" || a.status === filter).sort((a, b) => a.date.localeCompare(b.date));
  const act = (a: Appointment, s: Appointment["status"]) => { setAppointmentStatus(a.id, s); toast("success", `Viewing ${s}`, `${a.name} · ${prettyDate(a.date)}`); };
  return (
    <>
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        {["all", "pending", "confirmed", "completed", "cancelled"].map((f) => <button key={f} onClick={() => setFilter(f)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold capitalize ${filter === f ? "bg-navy text-white dark:bg-brand-600" : "border border-line text-ink-soft"}`}>{f} ({f === "all" ? list.length : list.filter((a) => a.status === f).length})</button>)}
      </div>
      {rows.length === 0 ? <EmptyState icon={<Eye size={24} />} title="No appointments" body="Viewing requests will appear here." /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-surface-2 text-left text-xs uppercase tracking-wider text-muted"><tr><th className="p-4">Client</th><th className="p-4">Property</th><th className="p-4">When</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((a) => (
                <tr key={a.id}>
                  <td className="p-4"><p className="font-bold">{a.name}</p><p className="text-xs text-muted">{a.email} · {a.phone}</p></td>
                  <td className="p-4 text-ink-soft">{findProperty(a.propertyId)?.title ?? "Removed"}<p className="text-xs text-muted">{a.kind}</p></td>
                  <td className="p-4 whitespace-nowrap">{prettyDate(a.date)}<p className="text-xs text-muted">{a.time}</p></td>
                  <td className="p-4"><Badge s={a.status} /></td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1.5">
                      {a.status === "pending" && <button onClick={() => act(a, "confirmed")} className={btn.small}><Check size={13} /> Confirm</button>}
                      {a.status === "confirmed" && <button onClick={() => act(a, "completed")} className={btn.small}>Mark done</button>}
                      {(a.status === "pending" || a.status === "confirmed") && <button onClick={() => act(a, "cancelled")} className={btn.smallGhost}><X size={13} /> Cancel</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/* ---------------- Inquiries ---------------- */
export function InquiryList({ list }: { list: Inquiry[] }) {
  const { findProperty, setInquiryStatus, toast } = useStore();
  const [filter, setFilter] = useState("all");
  const rows = list.filter((i) => filter === "all" || i.status === filter);
  return (
    <>
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        {["all", "new", "replied", "closed"].map((f) => <button key={f} onClick={() => setFilter(f)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold capitalize ${filter === f ? "bg-navy text-white dark:bg-brand-600" : "border border-line text-ink-soft"}`}>{f} ({f === "all" ? list.length : list.filter((i) => i.status === f).length})</button>)}
      </div>
      {rows.length === 0 ? <EmptyState icon={<MessageSquare size={24} />} title="No enquiries" body="New leads will appear here." /> : (
        <div className="grid gap-3">
          {rows.map((i) => {
            const p = i.propertyId ? findProperty(i.propertyId) : undefined;
            return (
              <div key={i.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold">{i.name} <span className="ml-1 rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-bold uppercase text-muted">{i.kind}</span></p>
                    <p className="text-xs text-muted">{i.email}{i.phone ? ` · ${i.phone}` : ""} · {timeAgo(i.createdAt)}</p>
                    {p && <Link href={`/properties/${p.slug}`} className="mt-1 block text-xs font-semibold text-brand-700 dark:text-brand-400">Re: {p.title}</Link>}
                  </div>
                  <Badge s={i.status} />
                </div>
                <p className="mt-3 text-sm text-ink-soft">{i.message}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={`mailto:${i.email}?subject=${encodeURIComponent(p ? `Re: ${p.title}` : "Your ESTATELY enquiry")}`} onClick={() => i.status === "new" && setInquiryStatus(i.id, "replied")} className={btn.small}><MessageSquare size={13} /> Reply by email</a>
                  {i.status !== "replied" && <button onClick={() => { setInquiryStatus(i.id, "replied"); toast("success", "Marked as replied"); }} className={btn.smallGhost}>Mark replied</button>}
                  {i.status !== "closed" && <button onClick={() => { setInquiryStatus(i.id, "closed"); toast("info", "Enquiry closed"); }} className={btn.smallGhost}>Close</button>}
                  {i.status === "closed" && <button onClick={() => setInquiryStatus(i.id, "new")} className={btn.smallGhost}>Reopen</button>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

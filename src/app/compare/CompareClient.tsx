"use client";

import Link from "next/link";
import { Check, GitCompareArrows, Plus, X } from "lucide-react";
import { EmptyState, Eyebrow, Spinner, btn } from "@/components/ui";
import { CITIES, formatPrice, img, type Property } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function CompareClient() {
  const { state, findProperty, toggleCompare, clearCompare, activeProperties, ready } = useStore();
  if (!ready) return <div className="grid min-h-[60vh] place-items-center"><Spinner /></div>;
  const list = state.compare.map((s) => findProperty(s)).filter((p): p is Property => !!p);
  const suggestions = activeProperties.filter((p) => !state.compare.includes(p.slug)).slice(0, 4);
  const best = (f: (p: Property) => number, low = true) => {
    if (list.length < 2) return "";
    const vals = list.map(f).filter((v) => v > 0);
    return low ? Math.min(...vals) : Math.max(...vals);
  };
  const rows: { label: string; v: (p: Property) => React.ReactNode; score?: (p: Property) => number; low?: boolean }[] = [
    { label: "Price", v: (p) => formatPrice(p), score: (p) => p.price, low: true },
    { label: "Location", v: (p) => `${p.neighborhood}, ${CITIES[p.city].name}` },
    { label: "Type", v: (p) => `${p.type} · ${p.mode === "buy" ? "Sale" : "Rent"}` },
    { label: "Area", v: (p) => `${p.area.toLocaleString()} sq ft`, score: (p) => p.area, low: false },
    { label: "Price / sq ft", v: (p) => (p.area ? `$${(p.price / p.area).toFixed(p.mode === "rent" ? 2 : 0)}` : "—"), score: (p) => (p.area ? p.price / p.area : 0), low: true },
    { label: "Bedrooms", v: (p) => p.beds || "—", score: (p) => p.beds, low: false },
    { label: "Bathrooms", v: (p) => p.baths || "—", score: (p) => p.baths, low: false },
    { label: "Parking", v: (p) => p.parking || "—", score: (p) => p.parking, low: false },
    { label: "Year built", v: (p) => p.yearBuilt ?? "—", score: (p) => p.yearBuilt ?? 0, low: false },
    { label: "Features", v: (p) => <ul className="space-y-1">{p.features.slice(0, 5).map((f) => <li key={f} className="flex gap-1.5"><Check size={14} className="mt-0.5 shrink-0 text-brand-600" />{f}</li>)}</ul> },
  ];
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>Compare</Eyebrow>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight">Side-by-side comparison</h1>
          <p className="mt-2 text-muted">Best values in each row are highlighted in green.</p>
        </div>
        {list.length > 0 && <button onClick={clearCompare} className={btn.smallGhost}>Clear all</button>}
      </div>
      {list.length === 0 ? (
        <div className="mt-10"><EmptyState icon={<GitCompareArrows size={24} />} title="Nothing to compare yet" body="Use the Compare button on any property card to add up to three homes." action={<Link href="/properties" className={btn.primary}>Browse properties</Link>} /></div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-3xl border border-line">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="w-40 bg-surface-2 p-4 text-left align-bottom text-xs font-bold uppercase tracking-wider text-muted">Property</th>
                {list.map((p) => (
                  <th key={p.id} className="bg-surface p-4 text-left align-top font-normal">
                    <div className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img(p.art)} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover" />
                      <button onClick={() => toggleCompare(p.slug)} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white text-navy shadow" aria-label={`Remove ${p.title}`}><X size={15} /></button>
                    </div>
                    <Link href={`/properties/${p.slug}`} className="mt-3 block text-base font-bold hover:text-brand-700">{p.title}</Link>
                  </th>
                ))}
                {list.length < 3 && (
                  <th className="bg-surface p-4 align-top font-normal">
                    <div className="grid aspect-[4/3] place-items-center rounded-2xl border-2 border-dashed border-line text-center">
                      <div className="p-3">
                        <Plus className="mx-auto text-muted" />
                        <p className="mt-2 text-xs text-muted">Add a property</p>
                        <div className="mt-2 flex flex-col gap-1">
                          {suggestions.slice(0, 3).map((s) => <button key={s.id} onClick={() => toggleCompare(s.slug)} className="truncate rounded-full bg-surface-3 px-3 py-1 text-[11px] font-semibold hover:text-brand-700">{s.title}</button>)}
                        </div>
                      </div>
                    </div>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const b = r.score ? best(r.score, r.low) : "";
                return (
                  <tr key={r.label} className="border-t border-line">
                    <th scope="row" className="bg-surface-2 p-4 text-left text-xs font-bold uppercase tracking-wider text-muted">{r.label}</th>
                    {list.map((p) => {
                      const win = r.score && b !== "" && r.score(p) === b;
                      return <td key={p.id} className={`p-4 align-top font-semibold ${win ? "bg-brand-50 text-brand-800 dark:bg-brand-900/30 dark:text-brand-300" : ""}`}>{r.v(p)}</td>;
                    })}
                    {list.length < 3 && <td />}
                  </tr>
                );
              })}
              <tr className="border-t border-line">
                <th scope="row" className="bg-surface-2 p-4" />
                {list.map((p) => <td key={p.id} className="p-4"><Link href={`/properties/${p.slug}`} className={btn.small}>View details</Link></td>)}
                {list.length < 3 && <td />}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, ChevronDown, LayoutGrid, List, MapPin, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import PropertyCard from "@/components/PropertyCard";
import SearchSuggest from "@/components/SearchSuggest";
import { DemoTag, EmptyState, btn, input } from "@/components/ui";
import { CITIES, TYPES, type CityId, type Property } from "@/lib/data";
import { useStore } from "@/lib/store";

const PAGE = 9;
const SORTS = [
  { id: "newest", label: "Newest first" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "popular", label: "Most popular" },
];

export function applyFilters(list: Property[], sp: URLSearchParams) {
  const q = (sp.get("q") ?? "").trim().toLowerCase();
  const mode = sp.get("mode");
  const type = sp.get("type");
  const city = sp.get("city");
  const min = +(sp.get("min") ?? 0);
  const max = +(sp.get("max") ?? 0);
  const beds = +(sp.get("beds") ?? 0);
  const baths = +(sp.get("baths") ?? 0);
  const minArea = +(sp.get("minArea") ?? 0);
  const maxArea = +(sp.get("maxArea") ?? 0);
  let r = list.filter((p) => {
    if (mode && p.mode !== mode) return false;
    if (type && p.type !== type) return false;
    if (city && p.city !== city) return false;
    if (min && p.price < min) return false;
    if (max && p.price > max) return false;
    if (beds && p.beds < beds) return false;
    if (baths && p.baths < baths) return false;
    if (minArea && p.area < minArea) return false;
    if (maxArea && p.area > maxArea) return false;
    if (q) {
      const hay = `${p.title} ${p.neighborhood} ${p.address} ${CITIES[p.city].label} ${p.type} ${p.features.join(" ")}`.toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w.replace(/,$/, "")))) return false;
    }
    return true;
  });
  const sort = sp.get("sort") ?? "newest";
  r = [...r].sort((a, b) =>
    sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : sort === "popular" ? b.views + b.saves * 5 - (a.views + a.saves * 5) : a.listedDaysAgo - b.listedDaysAgo,
  );
  return r;
}

function describe(sp: URLSearchParams) {
  const parts: string[] = [];
  const type = sp.get("type");
  parts.push(type ? TYPES.find((t) => t.id === type)?.plural ?? type : "Properties");
  const mode = sp.get("mode");
  if (mode) parts.push(mode === "buy" ? "for sale" : "for rent");
  const city = sp.get("city") as CityId | null;
  if (city && CITIES[city]) parts.push(`in ${CITIES[city].name}`);
  if (sp.get("q")) parts.push(`matching “${sp.get("q")}”`);
  return parts.join(" ");
}

export default function ListingsClient() {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const { activeProperties, state, setPrefs, saveSearch, ready } = useStore();
  const [drawer, setDrawer] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [q, setQ] = useState(sp.get("q") ?? "");
  const view = ready ? state.prefs.view : "grid";

  useEffect(() => setQ(sp.get("q") ?? ""), [sp]);
  useEffect(() => setShown(PAGE), [sp]);

  const set = (patch: Record<string, string | number | null>) => {
    const n = new URLSearchParams(sp.toString());
    Object.entries(patch).forEach(([k, v]) => (v === null || v === "" || v === 0 ? n.delete(k) : n.set(k, String(v))));
    router.replace(`${path}${n.toString() ? `?${n}` : ""}`, { scroll: false });
  };

  const results = useMemo(() => applyFilters(activeProperties, sp), [activeProperties, sp]);
  const mode = sp.get("mode") ?? "";
  const activeCount = ["type", "city", "min", "max", "beds", "baths", "minArea", "maxArea", "q"].filter((k) => sp.get(k)).length;
  const title = describe(sp);

  const filters = (
    <div className="space-y-6">
      <FilterBlock title="Listing">
        <div className="grid grid-cols-3 gap-1 rounded-full bg-surface-3 p-1">
          {[["", "All"], ["buy", "Buy"], ["rent", "Rent"]].map(([v, l]) => (
            <button key={l} onClick={() => set({ mode: v, min: null, max: null })} className={`rounded-full py-2 text-sm font-semibold transition ${mode === v ? "bg-surface text-brand-700 shadow-sm dark:text-brand-400" : "text-muted"}`} aria-pressed={mode === v}>{l}</button>
          ))}
        </div>
      </FilterBlock>
      <FilterBlock title="Location">
        <select value={sp.get("city") ?? ""} onChange={(e) => set({ city: e.target.value })} className={input} aria-label="City">
          <option value="">All cities</option>
          {(Object.keys(CITIES) as CityId[]).map((c) => <option key={c} value={c}>{CITIES[c].label}</option>)}
        </select>
      </FilterBlock>
      <FilterBlock title="Property type">
        <div className="flex flex-wrap gap-2">
          {[{ id: "", plural: "All" }, ...TYPES].map((t) => (
            <button key={t.plural} onClick={() => set({ type: t.id })} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${(sp.get("type") ?? "") === t.id ? "border-brand-600 bg-brand-600 text-white" : "border-line text-ink-soft hover:border-brand-500"}`} aria-pressed={(sp.get("type") ?? "") === t.id}>{t.plural}</button>
          ))}
        </div>
      </FilterBlock>
      <FilterBlock title={`Price (USD${mode === "rent" ? " / month" : ""})`}>
        <div className="grid grid-cols-2 gap-2">
          <NumberInput label="Min price" value={sp.get("min")} onCommit={(v) => set({ min: v })} placeholder="Min" />
          <NumberInput label="Max price" value={sp.get("max")} onCommit={(v) => set({ max: v })} placeholder="Max" />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(mode === "rent" ? [[0, 2000], [2000, 10000], [10000, 0]] : [[0, 500000], [500000, 2000000], [2000000, 0]]).map(([a, b]) => (
            <button key={`${a}-${b}`} onClick={() => set({ min: a, max: b })} className="rounded-full bg-surface-3 px-2.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-brand-700">
              {a ? `$${a >= 1e6 ? a / 1e6 + "M" : a / 1000 + "K"}` : "Any"} – {b ? `$${b >= 1e6 ? b / 1e6 + "M" : b / 1000 + "K"}` : "Up"}
            </button>
          ))}
        </div>
      </FilterBlock>
      <FilterBlock title="Bedrooms">
        <Chips value={+(sp.get("beds") ?? 0)} onChange={(v) => set({ beds: v })} options={[0, 1, 2, 3, 4, 5]} />
      </FilterBlock>
      <FilterBlock title="Bathrooms">
        <Chips value={+(sp.get("baths") ?? 0)} onChange={(v) => set({ baths: v })} options={[0, 1, 2, 3, 4]} />
      </FilterBlock>
      <FilterBlock title="Size (sq ft)">
        <div className="grid grid-cols-2 gap-2">
          <NumberInput label="Min size" value={sp.get("minArea")} onCommit={(v) => set({ minArea: v })} placeholder="Min" />
          <NumberInput label="Max size" value={sp.get("maxArea")} onCommit={(v) => set({ maxArea: v })} placeholder="Max" />
        </div>
      </FilterBlock>
      <button onClick={() => router.replace(path, { scroll: false })} className={`${btn.ghost} w-full`}><RotateCcw size={15} /> Reset all filters</button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600">Property search</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">{results.length} {results.length === 1 ? "property" : "properties"} found <DemoTag>Demo listings</DemoTag></p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            set({ q: q.trim() });
          }}
          className="flex w-full items-center gap-2 rounded-full border border-line bg-surface p-1.5 pl-4 shadow-soft md:w-[420px]"
          role="search"
        >
          <MapPin size={18} className="shrink-0 text-brand-600" />
          <div className="min-w-0 flex-1">
            <label htmlFor="list-q" className="sr-only">Search location or property</label>
            <SearchSuggest id="list-q" value={q} onChange={setQ} onPick={(v) => set({ q: v })} />
          </div>
          {q && <button type="button" onClick={() => { setQ(""); set({ q: null }); }} className="text-muted hover:text-ink" aria-label="Clear search"><X size={16} /></button>}
          <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-600 text-white" aria-label="Search"><Search size={17} /></button>
        </form>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="card sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto p-5">
            <div className="mb-5 flex items-center justify-between"><h2 className="font-bold">Filters</h2>{activeCount > 0 && <span className="rounded-full bg-brand-600 px-2 text-xs font-bold text-white">{activeCount}</span>}</div>
            {filters}
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <button onClick={() => setDrawer(true)} className={`${btn.smallGhost} !py-2.5 lg:hidden`}><SlidersHorizontal size={15} /> Filters {activeCount > 0 && <span className="rounded-full bg-brand-600 px-1.5 text-[10px] text-white">{activeCount}</span>}</button>
            <div className="relative">
              <label htmlFor="sort" className="sr-only">Sort by</label>
              <select id="sort" value={sp.get("sort") ?? "newest"} onChange={(e) => set({ sort: e.target.value === "newest" ? null : e.target.value })} className="appearance-none rounded-full border border-line bg-surface py-2.5 pl-4 pr-9 text-xs font-semibold text-ink-soft outline-none focus:border-brand-500">
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
            </div>
            <button onClick={() => saveSearch(title, sp.toString())} disabled={!sp.toString()} className={`${btn.smallGhost} !py-2.5`} title={sp.toString() ? "Save this search" : "Add a filter to save a search"}><Bookmark size={14} /> Save search</button>
            <div className="ml-auto flex rounded-full border border-line bg-surface p-1" role="group" aria-label="Layout">
              <button onClick={() => setPrefs({ view: "grid" })} className={`grid h-8 w-8 place-items-center rounded-full ${view === "grid" ? "bg-navy text-white dark:bg-brand-600" : "text-muted"}`} aria-label="Grid view" aria-pressed={view === "grid"}><LayoutGrid size={15} /></button>
              <button onClick={() => setPrefs({ view: "list" })} className={`grid h-8 w-8 place-items-center rounded-full ${view === "list" ? "bg-navy text-white dark:bg-brand-600" : "text-muted"}`} aria-label="List view" aria-pressed={view === "list"}><List size={15} /></button>
            </div>
          </div>

          {activeCount > 0 && (
            <div className="mb-5 flex flex-wrap gap-2">
              {sp.get("q") && <ChipX onClear={() => set({ q: null })}>“{sp.get("q")}”</ChipX>}
              {sp.get("city") && <ChipX onClear={() => set({ city: null })}>{CITIES[sp.get("city") as CityId]?.name}</ChipX>}
              {sp.get("type") && <ChipX onClear={() => set({ type: null })}>{sp.get("type")}</ChipX>}
              {sp.get("min") && <ChipX onClear={() => set({ min: null })}>Min ${(+sp.get("min")!).toLocaleString()}</ChipX>}
              {sp.get("max") && <ChipX onClear={() => set({ max: null })}>Max ${(+sp.get("max")!).toLocaleString()}</ChipX>}
              {sp.get("beds") && <ChipX onClear={() => set({ beds: null })}>{sp.get("beds")}+ beds</ChipX>}
              {sp.get("baths") && <ChipX onClear={() => set({ baths: null })}>{sp.get("baths")}+ baths</ChipX>}
              {sp.get("minArea") && <ChipX onClear={() => set({ minArea: null })}>≥ {sp.get("minArea")} sq ft</ChipX>}
              {sp.get("maxArea") && <ChipX onClear={() => set({ maxArea: null })}>≤ {sp.get("maxArea")} sq ft</ChipX>}
            </div>
          )}

          {results.length === 0 ? (
            <EmptyState icon={<Search size={24} />} title="No properties match these filters" body="Try widening the price range, removing a filter or searching a different city." action={<button onClick={() => router.replace(path)} className={btn.primary}>Reset filters</button>} />
          ) : (
            <>
              <motion.div layout className={view === "grid" ? "grid gap-6 sm:grid-cols-2 xl:grid-cols-3" : "grid gap-5"}>
                <AnimatePresence mode="popLayout">
                  {results.slice(0, shown).map((p, i) => <PropertyCard key={p.id} p={p} view={view} priority={i < 3} />)}
                </AnimatePresence>
              </motion.div>
              <div className="mt-10 flex flex-col items-center gap-3">
                <p className="text-sm text-muted">Showing {Math.min(shown, results.length)} of {results.length}</p>
                <div className="h-1.5 w-48 overflow-hidden rounded-full bg-surface-3"><div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${(Math.min(shown, results.length) / results.length) * 100}%` }} /></div>
                {shown < results.length && <button onClick={() => setShown((s) => s + PAGE)} className={btn.ghost}>Load more properties</button>}
              </div>
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-[100] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute inset-0 bg-navy/50 backdrop-blur-sm" onClick={() => setDrawer(false)} aria-label="Close filters" />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 34 }} className="absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-[2rem] bg-bg p-5 pb-28" role="dialog" aria-label="Filters">
              <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
              <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-bold">Filters</h2><button onClick={() => setDrawer(false)} className={btn.icon} aria-label="Close"><X size={18} /></button></div>
              {filters}
              <div className="fixed inset-x-0 bottom-0 border-t border-line bg-bg p-4">
                <button onClick={() => setDrawer(false)} className={`${btn.primary} w-full`}>Show {results.length} properties</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">{title}</h3>
      {children}
    </div>
  );
}

function Chips({ value, onChange, options }: { value: number; onChange: (v: number) => void; options: number[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button key={o} onClick={() => onChange(o)} className={`h-9 min-w-11 rounded-full border px-3 text-xs font-semibold transition ${value === o ? "border-brand-600 bg-brand-600 text-white" : "border-line text-ink-soft hover:border-brand-500"}`} aria-pressed={value === o}>{o === 0 ? "Any" : `${o}+`}</button>
      ))}
    </div>
  );
}

function NumberInput({ value, onCommit, placeholder, label }: { value: string | null; onCommit: (v: number | null) => void; placeholder: string; label: string }) {
  const [v, setV] = useState(value ?? "");
  useEffect(() => setV(value ?? ""), [value]);
  const commit = () => onCommit(v ? Math.max(0, +v.replace(/[^0-9]/g, "")) : null);
  return <input aria-label={label} inputMode="numeric" value={v} onChange={(e) => setV(e.target.value.replace(/[^0-9]/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} placeholder={placeholder} className={`${input} !py-2.5`} />;
}

function ChipX({ children, onClear }: { children: React.ReactNode; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 py-1 pl-3 pr-1 text-xs font-semibold text-brand-800 dark:bg-brand-900/30 dark:text-brand-300">
      {children}
      <button onClick={onClear} className="grid h-5 w-5 place-items-center rounded-full hover:bg-brand-100 dark:hover:bg-brand-800" aria-label="Remove filter"><X size={12} /></button>
    </span>
  );
}

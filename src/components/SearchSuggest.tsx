"use client";

import { Building2, MapPin, Search } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CITIES, type CityId } from "@/lib/data";
import { useStore } from "@/lib/store";

interface Suggestion { kind: "city" | "area" | "property"; label: string; sub: string; value: string; href?: string }

export function useSuggestions(q: string) {
  const { activeProperties } = useStore();
  return useMemo(() => {
    const all: Suggestion[] = [];
    (Object.keys(CITIES) as CityId[]).forEach((c) => all.push({ kind: "city", label: CITIES[c].label, sub: `${activeProperties.filter((p) => p.city === c).length} properties`, value: CITIES[c].name }));
    const areas = new Map<string, string>();
    activeProperties.forEach((p) => areas.set(p.neighborhood, CITIES[p.city].label));
    areas.forEach((city, n) => all.push({ kind: "area", label: n, sub: city, value: n }));
    activeProperties.forEach((p) => all.push({ kind: "property", label: p.title, sub: `${p.type} · ${p.neighborhood}`, value: p.title, href: `/properties/${p.slug}` }));
    const term = q.trim().toLowerCase();
    if (!term) return all.filter((s) => s.kind === "city");
    return all.filter((s) => s.label.toLowerCase().includes(term) || s.sub.toLowerCase().includes(term)).slice(0, 8);
  }, [q, activeProperties]);
}

export default function SearchSuggest({ value, onChange, onPick, placeholder = "City, neighbourhood or property", id = "location", inputClass = "" }: { value: string; onChange: (v: string) => void; onPick?: (v: string) => void; placeholder?: string; id?: string; inputClass?: string }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const items = useSuggestions(value);
  const router = useRouter();
  const blurT = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pick = (s: Suggestion) => {
    setOpen(false);
    if (s.href) return router.push(s.href);
    onChange(s.value);
    onPick?.(s.value);
  };

  return (
    <div className="relative">
      <input
        id={id}
        value={value}
        autoComplete="off"
        role="combobox"
        aria-expanded={open && items.length > 0}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => (blurT.current = setTimeout(() => setOpen(false), 150))}
        onKeyDown={(e) => {
          if (!open) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          if (e.key === "Enter" && items[active] && value.trim()) { e.preventDefault(); pick(items[active]); }
          if (e.key === "Escape") setOpen(false);
        }}
        placeholder={placeholder}
        className={`w-full bg-transparent text-sm font-semibold text-ink outline-none placeholder:font-medium placeholder:text-muted ${inputClass}`}
      />
      {open && items.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="card absolute left-0 top-[calc(100%+14px)] z-40 max-h-80 w-[min(380px,85vw)] overflow-y-auto p-2 shadow-lift">
          {!value.trim() && <li className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-widest text-muted">Popular locations</li>}
          {items.map((s, i) => (
            <li key={s.kind + s.label} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(s)}
                onMouseEnter={() => setActive(i)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${i === active ? "bg-brand-50 dark:bg-brand-900/30" : ""}`}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface-3 text-brand-600">
                  {s.kind === "property" ? <Building2 size={16} /> : s.kind === "area" ? <Search size={16} /> : <MapPin size={16} />}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">{s.label}</span>
                  <span className="block truncate text-xs text-muted">{s.sub}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

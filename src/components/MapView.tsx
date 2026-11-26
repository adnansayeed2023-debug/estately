import { ExternalLink, MapPin } from "lucide-react";

// Stylised, offline-friendly location map (no API key needed). Each property gets a
// slightly different street layout seeded from its coordinates.
export default function MapView({ lat, lng, label, water = false, className = "" }: { lat: number; lng: number; label: string; water?: boolean; className?: string }) {
  let s = Math.abs(Math.round(lat * 1000 + lng * 1000));
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const roadsH = Array.from({ length: 5 }, (_, i) => 50 + i * 70 + r() * 30);
  const roadsV = Array.from({ length: 7 }, (_, i) => 40 + i * 110 + r() * 40);
  const blocks: { x: number; y: number; w: number; h: number; c: string }[] = [];
  for (let i = 0; i < 26; i++) blocks.push({ x: r() * 760, y: r() * 360, w: 30 + r() * 60, h: 20 + r() * 40, c: r() > 0.8 ? "park" : "b" });
  const gmaps = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  return (
    <div className={`relative overflow-hidden rounded-3xl border border-line ${className}`}>
      <svg viewBox="0 0 800 400" className="h-full w-full" role="img" aria-label={`Stylised map showing the approximate location of ${label}`}>
        <rect width="800" height="400" className="fill-[#eef1ea] dark:fill-[#16222b]" />
        {water && <path d="M0 300 C 200 260, 400 340, 800 290 V 400 H 0 Z" className="fill-[#bfdbe8] dark:fill-[#1d3a4d]" />}
        <path d="M560 0 C 600 80, 700 120, 800 110 V 0 Z" className="fill-[#bfdbe8] dark:fill-[#1d3a4d]" />
        {blocks.map((b, i) => (
          <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="6" className={b.c === "park" ? "fill-[#cfe5c4] dark:fill-[#1f3a2c]" : "fill-[#e2e5de] dark:fill-[#1c2a34]"} />
        ))}
        {roadsH.map((y, i) => <path key={`h${i}`} d={`M0 ${y} Q 400 ${y + (i % 2 ? 18 : -18)} 800 ${y}`} className="stroke-white dark:stroke-[#2a3a46]" strokeWidth={i === 2 ? 14 : 8} fill="none" />)}
        {roadsV.map((x, i) => <path key={`v${i}`} d={`M${x} 0 L ${x + (i % 2 ? 30 : -30)} 400`} className="stroke-white dark:stroke-[#2a3a46]" strokeWidth={i === 3 ? 14 : 7} fill="none" />)}
        <path d={`M0 ${roadsH[2]} Q 400 ${roadsH[2] - 18} 800 ${roadsH[2]}`} stroke="#c5a044" strokeOpacity="0.45" strokeWidth="3" fill="none" />
        <circle cx="400" cy="200" r="70" fill="#059669" opacity="0.12" />
        <circle cx="400" cy="200" r="38" fill="#059669" opacity="0.18">
          <animate attributeName="r" values="30;60;30" dur="3s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.3;0;0.3" dur="3s" repeatCount="indefinite" />
        </circle>
      </svg>
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
        <span className="grid h-12 w-12 place-items-center rounded-full rounded-br-none bg-brand-600 text-white shadow-lg rotate-45"><MapPin size={22} className="-rotate-45" /></span>
      </div>
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-navy shadow">{lat.toFixed(4)}, {lng.toFixed(4)} · approximate</span>
        <a href={gmaps} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-1.5 text-xs font-semibold text-white shadow transition hover:bg-brand-700">Open in Google Maps <ExternalLink size={12} /></a>
      </div>
    </div>
  );
}

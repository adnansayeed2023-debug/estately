import Link from "next/link";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#059669" />
      <path d="M9 20.5 20 11l11 9.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 19v10h14V19" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" />
      <rect x="17.5" y="22" width="5" height="7" rx="1" fill="#C5A044" />
    </svg>
  );
}

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="ESTATELY home">
      <LogoMark />
      <span className={`text-lg font-extrabold tracking-[0.18em] ${light ? "text-white" : "text-ink"}`}>
        ESTATE<span className="text-gold-500">LY</span>
      </span>
    </Link>
  );
}

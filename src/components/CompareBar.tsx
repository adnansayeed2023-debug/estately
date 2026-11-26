"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { GitCompareArrows, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { img } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function CompareBar() {
  const { state, findProperty, toggleCompare, clearCompare, ready } = useStore();
  const path = usePathname();
  const items = state.compare.map((s) => findProperty(s)).filter(Boolean);
  const show = ready && items.length > 0 && path !== "/compare" && !path.startsWith("/admin") && !path.startsWith("/agent");
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }} className="fixed bottom-4 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2">
          <div className="flex items-center gap-3 rounded-full bg-navy p-2 pl-4 text-white shadow-lift ring-1 ring-white/10">
            <GitCompareArrows size={18} className="shrink-0 text-gold-400" />
            <div className="flex -space-x-2">
              {items.map((p) => (
                <button key={p!.id} onClick={() => toggleCompare(p!.slug)} className="group relative" aria-label={`Remove ${p!.title} from compare`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(p!.art)} alt="" className="h-9 w-9 rounded-full object-cover ring-2 ring-navy" />
                  <span className="absolute inset-0 hidden place-items-center rounded-full bg-black/60 group-hover:grid"><X size={14} /></span>
                </button>
              ))}
            </div>
            <span className="hidden text-sm font-semibold sm:inline">{items.length}/3 selected</span>
            <button onClick={clearCompare} className="ml-auto text-xs font-semibold text-white/60 hover:text-white">Clear</button>
            <Link href="/compare" className="rounded-full bg-gold-500 px-4 py-2 text-sm font-bold text-navy transition hover:bg-gold-400">Compare now</Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

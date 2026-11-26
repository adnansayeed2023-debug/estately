"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";

export default function Newsletter({ dark = false }: { dark?: boolean }) {
  const { subscribe, toast } = useStore();
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Please enter a valid email address.");
    setErr("");
    const ok = subscribe(email);
    toast(ok ? "success" : "info", ok ? "You're subscribed" : "Already subscribed", ok ? "Demo: saved in this browser only, no email is sent." : email);
    setEmail("");
  };
  return (
    <form onSubmit={submit} className="mt-4" noValidate>
      <div className={`flex items-center gap-2 rounded-full p-1.5 ${dark ? "bg-white/10 ring-1 ring-white/15" : "bg-surface ring-1 ring-line"}`}>
        <label htmlFor={dark ? "nl-footer" : "nl-main"} className="sr-only">Email address</label>
        <input id={dark ? "nl-footer" : "nl-main"} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className={`min-w-0 flex-1 bg-transparent px-4 py-2 text-sm outline-none ${dark ? "text-white placeholder:text-white/40" : "text-ink placeholder:text-muted"}`} />
        <button className="grid h-10 shrink-0 place-items-center rounded-full bg-gold-500 px-4 text-sm font-bold text-navy transition hover:bg-gold-400" aria-label="Subscribe">
          <span className="hidden sm:inline">Subscribe</span>
          <ArrowRight size={16} className="sm:hidden" />
        </button>
      </div>
      {err && <p className="mt-2 text-xs font-medium text-rose-400">{err}</p>}
    </form>
  );
}

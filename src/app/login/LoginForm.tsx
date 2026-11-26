"use client";

import Link from "next/link";
import { Briefcase, Eye, EyeOff, LogIn, ShieldCheck, User } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { dashFor } from "@/components/Navbar";
import { Field, btn, input } from "@/components/ui";
import { DEMO, useStore, type Role } from "@/lib/store";

export default function LoginForm() {
  const { login, toast } = useStore();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");

  const go = (e: string, p: string) => {
    const r = login(e, p);
    if (!r.ok) return setError(r.error ?? "Login failed.");
    toast("success", "Welcome back!", `Signed in as ${r.role} (demo).`);
    router.push(next && next.startsWith("/") ? next : dashFor(r.role));
  };

  const demo: { role: Role; icon: React.ReactNode; label: string; desc: string }[] = [
    { role: "user", icon: <User size={18} />, label: "Buyer / renter", desc: "Favourites, viewings, profile" },
    { role: "agent", icon: <Briefcase size={18} />, label: "Agent", desc: "My listings, leads, schedule" },
    { role: "admin", icon: <ShieldCheck size={18} />, label: "Admin", desc: "Full management dashboard" },
  ];

  return (
    <>
      <div className="grid gap-2 sm:grid-cols-3">
        {demo.map((d) => (
          <button key={d.role} onClick={() => go(DEMO[d.role].email, DEMO[d.role].password)} className="card flex flex-col items-start gap-1 p-4 text-left transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-soft">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30">{d.icon}</span>
            <span className="mt-1 text-sm font-bold">{d.label}</span>
            <span className="text-[11px] leading-tight text-muted">{d.desc}</span>
          </button>
        ))}
      </div>
      <div className="my-6 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line" /> or log in with email <span className="h-px flex-1 bg-line" /></div>
      <form onSubmit={(e) => { e.preventDefault(); if (!email || !password) return setError("Please enter your email and password."); go(email, password); }} className="space-y-4" noValidate>
        <Field label="Email"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} autoComplete="email" placeholder="you@email.com" /></Field>
        <Field label="Password">
          <div className="relative">
            <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className={`${input} pr-12`} autoComplete="current-password" placeholder="••••••••" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink" aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
        </Field>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-brand-600" /> Remember me</label>
          <Link href="/forgot-password" className="font-semibold text-brand-700 hover:underline dark:text-brand-400">Forgot password?</Link>
        </div>
        {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600 dark:bg-rose-500/10" role="alert">{error}</p>}
        <button className={`${btn.primary} w-full`}><LogIn size={16} /> Log in</button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">New to ESTATELY? <Link href="/register" className="font-semibold text-brand-700 hover:underline dark:text-brand-400">Create an account</Link></p>
      <p className="mt-4 rounded-xl bg-surface-2 p-3 text-center text-xs text-muted">Demo logins: user@ / agent@ / admin@estately.demo · password <b>demo1234</b></p>
    </>
  );
}

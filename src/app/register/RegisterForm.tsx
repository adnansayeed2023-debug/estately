"use client";

import Link from "next/link";
import { Briefcase, User, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { dashFor } from "@/components/Navbar";
import { Field, btn, input } from "@/components/ui";
import { useStore, type Role } from "@/lib/store";

export default function RegisterForm() {
  const { register, toast } = useStore();
  const router = useRouter();
  const [role, setRole] = useState<Role>("user");
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const strength = [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(f.password)).length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = "Please enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = "Please enter a valid email.";
    if (f.phone.replace(/[^0-9]/g, "").length < 7) er.phone = "Please enter a valid phone number.";
    if (f.password.length < 8) er.password = "Use at least 8 characters.";
    if (f.confirm !== f.password) er.confirm = "Passwords don't match.";
    if (!agree) er.agree = "Please accept the demo terms.";
    setErrors(er);
    if (Object.keys(er).length) return;
    const r = register({ name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), password: f.password, role });
    if (!r.ok) return setErrors({ email: r.error ?? "Could not register." });
    toast("success", "Account created", "Welcome to ESTATELY (demo account).");
    router.push(dashFor(role));
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid grid-cols-2 gap-2">
        {([["user", <User key="u" size={16} />, "Buyer / renter"], ["agent", <Briefcase key="a" size={16} />, "Agent"]] as const).map(([r, icon, l]) => (
          <button type="button" key={r} onClick={() => setRole(r)} className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${role === r ? "border-brand-600 bg-brand-600 text-white" : "border-line text-ink-soft"}`} aria-pressed={role === r}>{icon} {l}</button>
        ))}
      </div>
      <Field label="Full name" error={errors.name}><input value={f.name} onChange={set("name")} className={input} autoComplete="name" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" error={errors.email}><input type="email" value={f.email} onChange={set("email")} className={input} autoComplete="email" /></Field>
        <Field label="Phone" error={errors.phone}><input value={f.phone} onChange={set("phone")} className={input} autoComplete="tel" /></Field>
      </div>
      <Field label="Password" error={errors.password}>
        <input type="password" value={f.password} onChange={set("password")} className={input} autoComplete="new-password" />
        <span className="mt-2 flex gap-1" aria-hidden="true">{[0, 1, 2, 3].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < strength ? (strength > 2 ? "bg-brand-500" : "bg-gold-500") : "bg-line"}`} />)}</span>
      </Field>
      <Field label="Confirm password" error={errors.confirm}><input type="password" value={f.confirm} onChange={set("confirm")} className={input} autoComplete="new-password" /></Field>
      <label className="flex items-start gap-2 text-sm text-muted"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand-600" /> I understand this is a demo and my details stay in this browser. <Link href="/about#terms" className="font-semibold text-brand-700 dark:text-brand-400">Terms</Link></label>
      {errors.agree && <p className="text-xs font-medium text-rose-500">{errors.agree}</p>}
      <button className={`${btn.primary} w-full`}><UserPlus size={16} /> Create account</button>
      <p className="text-center text-sm text-muted">Already have an account? <Link href="/login" className="font-semibold text-brand-700 hover:underline dark:text-brand-400">Log in</Link></p>
    </form>
  );
}

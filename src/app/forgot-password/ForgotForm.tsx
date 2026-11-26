"use client";

import Link from "next/link";
import { ArrowLeft, MailCheck, Send } from "lucide-react";
import { useState } from "react";
import { DemoTag, Field, btn, input } from "@/components/ui";

export default function ForgotForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  if (sent) {
    return (
      <div className="card p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-600 text-white"><MailCheck size={26} /></span>
        <h2 className="mt-4 text-xl font-bold">Check your inbox</h2>
        <p className="mt-2 text-sm text-muted">If an account exists for <b>{email}</b>, a reset link is on its way.</p>
        <p className="mt-3"><DemoTag>Demo: no email is actually sent</DemoTag></p>
        <p className="mt-3 text-xs text-muted">Demo accounts use the password <b>demo1234</b>.</p>
        <Link href="/login" className={`${btn.primary} mt-6`}>Back to login</Link>
      </div>
    );
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Please enter a valid email."); setSent(true); }} className="space-y-4" noValidate>
      <Field label="Email" error={error}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} autoComplete="email" placeholder="you@email.com" /></Field>
      <button className={`${btn.primary} w-full`}><Send size={16} /> Send reset link</button>
      <Link href="/login" className="flex items-center justify-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft size={15} /> Back to login</Link>
    </form>
  );
}

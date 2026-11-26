"use client";

import Link from "next/link";
import { Lock, LogIn } from "lucide-react";
import { usePathname } from "next/navigation";
import { LogoMark } from "./Logo";
import { Spinner, btn } from "./ui";
import { DEMO, useStore, type Role } from "@/lib/store";
import { useRouter } from "next/navigation";

export default function AuthGate({ roles, children }: { roles?: Role[]; children: React.ReactNode }) {
  const { ready, user, login, toast } = useStore();
  const path = usePathname();
  const router = useRouter();
  if (!ready) return <div className="grid min-h-[60vh] place-items-center"><Spinner /></div>;
  if (!user || (roles && !roles.includes(user.role))) {
    const need = roles?.[0] ?? "user";
    return (
      <div className="mx-auto grid min-h-[65vh] max-w-lg place-items-center px-4 py-16 text-center">
        <div>
          <span className="relative mx-auto block w-fit"><LogoMark className="h-16 w-16" /><span className="absolute -bottom-2 -right-2 grid h-8 w-8 place-items-center rounded-full bg-gold-500 text-navy"><Lock size={15} /></span></span>
          <h1 className="mt-6 text-3xl font-extrabold">{user ? "This area needs a different role" : "Please log in to continue"}</h1>
          <p className="mt-2 text-muted">{user ? `You're signed in as ${user.role}. This page is for ${roles?.join(" or ")} accounts.` : "Sign in with your account, or open the demo account for this page in one click."}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => {
                const r = login(DEMO[need].email, DEMO[need].password);
                if (r.ok) { toast("success", `Signed in as demo ${need}`); router.refresh(); }
              }}
              className={btn.primary}
            >
              <LogIn size={16} /> Continue as demo {need}
            </button>
            <Link href={`/login?next=${encodeURIComponent(path)}`} className={btn.ghost}>Log in</Link>
          </div>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

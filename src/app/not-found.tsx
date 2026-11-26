import Link from "next/link";
import { Home, Search } from "lucide-react";
import { btn } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto grid min-h-[65vh] max-w-xl place-items-center px-4 py-20 text-center">
      <div>
        <p className="text-8xl font-extrabold tracking-tight text-brand-600">404</p>
        <h1 className="mt-4 text-3xl font-bold">This address isn&apos;t on the market</h1>
        <p className="mt-2 text-muted">The page you&apos;re looking for has moved or never existed.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={btn.primary}><Home size={16} /> Back home</Link>
          <Link href="/properties" className={btn.ghost}><Search size={16} /> Browse properties</Link>
        </div>
      </div>
    </div>
  );
}

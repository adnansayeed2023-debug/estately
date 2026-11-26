import Logo from "./Logo";
import { DemoTag } from "./ui";

export default function AuthShell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
      <div className="relative hidden overflow-hidden rounded-[2rem] lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/p/palm-signature-villa-2.svg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/30 to-transparent" />
        <div className="absolute inset-x-10 bottom-10 text-white">
          <Logo light />
          <p className="mt-6 text-3xl font-bold leading-tight">Save favourites, book viewings and track every enquiry in one place.</p>
          <p className="mt-3 text-white/70">Find Your Dream Property. Live Your Dream Life.</p>
        </div>
      </div>
      <div className="flex items-center justify-center py-6">
        <div className="w-full max-w-md">
          <DemoTag>Demo authentication · stored in this browser</DemoTag>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 text-muted">{sub}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

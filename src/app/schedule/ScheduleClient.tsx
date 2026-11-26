"use client";

import { CalendarCheck, Clock, ShieldCheck, Video } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { BookingForm } from "@/components/Forms";
import { Eyebrow, Serif } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function ScheduleClient() {
  const sp = useSearchParams();
  const { findProperty } = useStore();
  const pre = sp.get("property");
  const initial = pre ? findProperty(pre)?.id : undefined;
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-24 pt-12 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:px-8">
      <div className="min-w-0">
        <Eyebrow>Property viewings</Eyebrow>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Schedule a <Serif>visit</Serif></h1>
        <p className="mt-4 max-w-md text-muted">Choose a property, pick a day and an open time slot. The listing agent confirms within a few hours, and you can manage every booking from your dashboard.</p>
        <ul className="mt-8 space-y-4">
          {[[<CalendarCheck key="a" />, "Real-time availability", "Taken slots are crossed out so you never double-book."], [<Video key="b" />, "In person or video", "Abroad? Book a live video walkthrough instead."], [<Clock key="c" />, "Reschedule anytime", "Change or cancel from your dashboard in one tap."], [<ShieldCheck key="d" />, "Verified agents", "Every viewing is hosted by a licensed ESTATELY agent."]].map(([i, t, b]) => (
            <li key={t as string} className="flex gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30">{i}</span>
              <div><p className="font-bold">{t}</p><p className="text-sm text-muted">{b}</p></div>
            </li>
          ))}
        </ul>
      </div>
      <div className="card min-w-0 p-6 shadow-lift sm:p-8">
        <BookingForm key={initial ?? "none"} initialId={initial} />
      </div>
    </div>
  );
}

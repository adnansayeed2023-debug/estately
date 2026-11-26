import type { Metadata } from "next";
import { Suspense } from "react";
import ScheduleClient from "./ScheduleClient";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Schedule a Property Viewing",
  description: "Book an in-person or video viewing for any ESTATELY property. Choose a date and an available time, and the listing agent will confirm.",
  alternates: { canonical: "/schedule" },
};

export default function Page() {
  return (
    <Suspense fallback={<div className="grid min-h-[60vh] place-items-center"><Spinner /></div>}>
      <ScheduleClient />
    </Suspense>
  );
}

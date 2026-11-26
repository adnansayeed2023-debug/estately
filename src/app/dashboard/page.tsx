import type { Metadata } from "next";
import { Suspense } from "react";
import UserDashboard from "./UserDashboard";

export const metadata: Metadata = { title: "My Dashboard", description: "Your saved properties, viewings, enquiries and notifications.", robots: { index: false } };

export default function Page() {
  return <Suspense><UserDashboard /></Suspense>;
}

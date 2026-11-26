import type { Metadata } from "next";
import { Suspense } from "react";
import AdminDashboard from "./AdminDashboard";

export const metadata: Metadata = { title: "Property Management Dashboard", description: "ESTATELY admin: properties, agents, users, appointments and enquiries.", robots: { index: false } };

export default function Page() {
  return <Suspense><AdminDashboard /></Suspense>;
}

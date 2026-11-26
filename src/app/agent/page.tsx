import type { Metadata } from "next";
import { Suspense } from "react";
import AgentDashboard from "./AgentDashboard";

export const metadata: Metadata = { title: "Agent Portal", description: "Manage your listings, leads and viewing schedule.", robots: { index: false } };

export default function Page() {
  return <Suspense><AgentDashboard /></Suspense>;
}

import type { Metadata } from "next";
import AgentsClient from "./AgentsClient";

export const metadata: Metadata = {
  title: "Our Agents",
  description: "Meet ESTATELY's property consultants in Dhaka, Sylhet, Dubai, London and New York. Compare experience, specialties and listings, then contact an agent directly.",
  alternates: { canonical: "/agents" },
};

export default function Page() {
  return <AgentsClient />;
}

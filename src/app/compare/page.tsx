import type { Metadata } from "next";
import CompareClient from "./CompareClient";

export const metadata: Metadata = { title: "Compare Properties", description: "Compare up to three ESTATELY properties side by side: price, size, bedrooms, price per square foot and features.", alternates: { canonical: "/compare" } };

export default function Page() {
  return <CompareClient />;
}

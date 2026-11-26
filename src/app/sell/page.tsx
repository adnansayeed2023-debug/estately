import type { Metadata } from "next";
import SellClient from "./SellClient";

export const metadata: Metadata = {
  title: "Sell or Let Your Property",
  description: "List your apartment, house, villa, office or land with ESTATELY. Get an instant indicative valuation and a call from a local agent.",
  alternates: { canonical: "/sell" },
};

export default function Page() {
  return <SellClient />;
}

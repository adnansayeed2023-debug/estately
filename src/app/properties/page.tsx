import type { Metadata } from "next";
import { Suspense } from "react";
import ListingsClient from "./ListingsClient";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Properties for Sale & Rent",
  description: "Search apartments, houses, villas, offices, commercial space and land for sale or rent in Dhaka, Sylhet, Dubai, London and New York. Filter by price, bedrooms, bathrooms and size.",
  alternates: { canonical: "/properties" },
};

export default function PropertiesPage() {
  return (
    <Suspense fallback={<div className="grid min-h-[60vh] place-items-center"><Spinner /></div>}>
      <ListingsClient />
    </Suspense>
  );
}

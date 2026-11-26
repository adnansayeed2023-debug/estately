import type { Metadata } from "next";
import PropertyDetail from "./PropertyDetail";
import { CITIES, PROPERTIES, formatPrice, getProperty } from "@/lib/data";

export function generateStaticParams() {
  return PROPERTIES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProperty(slug);
  if (!p) return { title: "Property" };
  const where = `${p.neighborhood}, ${CITIES[p.city].label}`;
  return {
    title: `${p.title} · ${formatPrice(p)}`,
    description: `${p.type} for ${p.mode === "buy" ? "sale" : "rent"} in ${where}. ${p.beds ? `${p.beds} beds, ` : ""}${p.baths ? `${p.baths} baths, ` : ""}${p.area.toLocaleString("en-US")} sq ft. ${p.description[0].slice(0, 110)}`,
    alternates: { canonical: `/properties/${p.slug}` },
    openGraph: { title: p.title, description: `${formatPrice(p)} · ${where}`, images: [`/art/p/${p.art}-1.svg`] },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProperty(slug);
  const jsonLd = p && {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    description: p.description[0],
    address: p.address,
    offers: { "@type": "Offer", price: p.price, priceCurrency: "USD" },
  };
  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <PropertyDetail slug={slug} />
    </>
  );
}

import type { MetadataRoute } from "next";
import { AGENTS, PROPERTIES } from "@/lib/data";

const base = "https://estately.example.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/properties", "/properties?mode=buy", "/properties?mode=rent", "/agents", "/sell", "/schedule", "/about", "/contact", "/compare"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.8 })),
    ...PROPERTIES.filter((p) => p.status === "active").map((p) => ({ url: `${base}/properties/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...AGENTS.map((a) => ({ url: `${base}/agents/${a.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}

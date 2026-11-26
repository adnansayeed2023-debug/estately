import type { Metadata } from "next";
import AgentProfile from "./AgentProfile";
import { AGENTS, CITIES, getAgent } from "@/lib/data";

export function generateStaticParams() {
  return AGENTS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = getAgent(slug);
  if (!a) return { title: "Agent" };
  return { title: `${a.name}, ${a.title}`, description: `${a.name} is an ESTATELY ${a.title.toLowerCase()} covering ${a.cities.map((c) => CITIES[c].name).join(", ")}. ${a.bio.slice(0, 100)}`, alternates: { canonical: `/agents/${a.slug}` } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <AgentProfile slug={slug} />;
}

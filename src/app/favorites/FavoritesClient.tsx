"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import PropertyCard from "@/components/PropertyCard";
import { EmptyState, Eyebrow, Spinner, btn } from "@/components/ui";
import { useStore } from "@/lib/store";

export function FavoriteGrid() {
  const { state, findProperty, ready } = useStore();
  if (!ready) return <div className="grid place-items-center py-20"><Spinner /></div>;
  const list = state.favorites.map((s) => findProperty(s)).filter((p): p is NonNullable<typeof p> => !!p);
  if (!list.length) return <EmptyState icon={<Heart size={24} />} title="No favourites yet" body="Tap the heart on any property to save it here." action={<Link href="/properties" className={btn.primary}>Browse properties</Link>} />;
  return <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PropertyCard key={p.id} p={p} />)}</div>;
}

export default function FavoritesClient() {
  const { state } = useStore();
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
      <Eyebrow>Wishlist</Eyebrow>
      <h1 className="mb-8 mt-3 text-4xl font-extrabold tracking-tight">Your favourites <span className="text-muted">({state.favorites.length})</span></h1>
      <FavoriteGrid />
    </div>
  );
}

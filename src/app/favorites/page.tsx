import type { Metadata } from "next";
import FavoritesClient from "./FavoritesClient";

export const metadata: Metadata = { title: "Favourites", description: "Your saved ESTATELY properties.", robots: { index: false } };

export default function Page() {
  return <FavoritesClient />;
}

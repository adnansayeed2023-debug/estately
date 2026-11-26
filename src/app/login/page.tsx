import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "./LoginForm";
import AuthShell from "@/components/AuthShell";

export const metadata: Metadata = { title: "Log in", description: "Log in to your ESTATELY account to manage favourites, viewings and enquiries.", robots: { index: false } };

export default function Page() {
  return (
    <AuthShell title="Welcome back" sub="Log in, or try a one-click demo account below.">
      <Suspense><LoginForm /></Suspense>
    </AuthShell>
  );
}

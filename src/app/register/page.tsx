import type { Metadata } from "next";
import RegisterForm from "./RegisterForm";
import AuthShell from "@/components/AuthShell";

export const metadata: Metadata = { title: "Create an account", description: "Join ESTATELY to save properties, get alerts and book viewings.", robots: { index: false } };

export default function Page() {
  return (
    <AuthShell title="Create your account" sub="It takes less than a minute.">
      <RegisterForm />
    </AuthShell>
  );
}

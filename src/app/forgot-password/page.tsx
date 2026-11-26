import type { Metadata } from "next";
import ForgotForm from "./ForgotForm";
import AuthShell from "@/components/AuthShell";

export const metadata: Metadata = { title: "Reset password", description: "Reset your ESTATELY account password.", robots: { index: false } };

export default function Page() {
  return (
    <AuthShell title="Forgot your password?" sub="Enter your email and we'll send a reset link.">
      <ForgotForm />
    </AuthShell>
  );
}

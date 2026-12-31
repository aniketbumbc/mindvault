import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot password · Manova" };

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}

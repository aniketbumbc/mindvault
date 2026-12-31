import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = { title: "Reset password · Manova" };

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}

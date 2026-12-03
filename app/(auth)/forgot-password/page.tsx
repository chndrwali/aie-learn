import { ForgotPasswordForm } from "@/modules/auth/ui/form/forgot-password-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lupa password",
  description: "Minta tautan untuk membuat password baru AIE Learn.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}

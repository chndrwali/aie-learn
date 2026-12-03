import { Spinner } from "@/components/ui/spinner";
import { ResetPasswordForm } from "@/modules/auth/ui/form/reset-password-form";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Buat password baru",
  description: "Buat password baru untuk akun AIE Learn.",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<Spinner aria-hidden />}>
      <ResetPasswordForm />
    </Suspense>
  );
}

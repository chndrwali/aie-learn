import { AuthForm } from "@/modules/auth/ui/form";

export const metadata = {
  title: "Daftar",
  description: "Buat akun AIE Learn untuk mulai belajar.",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return <AuthForm variant="register" />;
}

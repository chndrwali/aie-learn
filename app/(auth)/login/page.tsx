import { AuthForm } from "@/modules/auth/ui/form";

export const metadata = {
  title: "Masuk",
  description: "Masuk ke AIE Learn untuk membuka materi.",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackURL?: string }>;
}) {
  const { callbackURL } = await searchParams;

  return <AuthForm variant="login" callbackURL={callbackURL} />;
}

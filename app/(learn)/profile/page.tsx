import { ProfileSettings } from "@/modules/learning/ui/components/profile-settings";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profil",
  description: "Profil, pengaturan akun, dan data belajar di AIE Learn.",
};

export default function ProfilePage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-sans text-2xl leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[28px]">
        Profil
      </h1>
      <p className="mt-2 font-sans text-sm text-muted-foreground">
        Pengaturan akun dan data belajarmu.
      </p>
      <ProfileSettings />
    </div>
  );
}

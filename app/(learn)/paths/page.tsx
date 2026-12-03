import { LearningPaths } from "@/modules/learning/ui/components/learning-paths";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Jalur belajar",
  description:
    "Jalur belajar tematik dari fase kurikulum AIE Learn yang sudah ada.",
};

export default function PathsPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-sans text-2xl leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[28px]">
        Jalur belajar
      </h1>
      <p className="mt-2 max-w-[68ch] font-sans text-sm text-muted-foreground">
        Urutan fase yang disusun ulang dari kurikulum yang sudah ada untuk
        tujuan tertentu. Tidak ada materi baru di jalur ini, progresmu tetap
        yang sama.
      </p>
      <LearningPaths />
    </div>
  );
}

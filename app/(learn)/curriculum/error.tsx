"use client";

import { Button } from "@/components/ui/button";

/** Error boundary kurikulum. */
export default function CurriculumError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-4 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-sans text-2xl leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[28px]">
        Kurikulum gagal dimuat
      </h1>
      <p className="font-sans text-sm text-muted-foreground">
        Terjadi kesalahan saat memuat kurikulum. Coba lagi.
      </p>
      <Button onClick={() => reset()} className="h-11 cursor-pointer rounded-lg sm:h-10">Coba lagi</Button>
    </div>
  );
}

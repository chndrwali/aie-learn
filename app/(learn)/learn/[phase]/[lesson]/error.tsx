"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";

/**
 * Error boundary rute materi (front-end-flow.md): sebut apa yang terjadi
 * dan langkah berikutnya, tanpa permintaan maaf berlebihan.
 */
export default function LessonError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-4 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-sans text-2xl leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[28px]">
        Materi gagal dimuat
      </h1>
      <p className="font-sans text-sm text-muted-foreground">
        Terjadi kesalahan saat memuat materi. Coba lagi, atau kembali ke
        kurikulum.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => reset()} className="h-11 cursor-pointer rounded-lg sm:h-10">Coba lagi</Button>
        <Button variant="outline" asChild className="h-11 cursor-pointer rounded-lg border-input shadow-none sm:h-10">
          <Link href="/curriculum">Kembali ke kurikulum</Link>
        </Button>
      </div>
    </div>
  );
}

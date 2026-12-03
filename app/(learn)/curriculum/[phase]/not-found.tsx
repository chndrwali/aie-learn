import { Button } from "@/components/ui/button";
import Link from "next/link";

/** Fase tidak ditemukan (slug salah / nonaktif). */
export default function PhaseNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-4 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-sans text-2xl leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[28px]">
        Fase tidak ditemukan
      </h1>
      <p className="font-sans text-sm text-muted-foreground">
        Fase yang kamu cari tidak ada atau sudah tidak aktif.
      </p>
      <Button asChild className="h-11 cursor-pointer rounded-lg sm:h-10">
        <Link href="/curriculum">Kembali ke kurikulum</Link>
      </Button>
    </div>
  );
}

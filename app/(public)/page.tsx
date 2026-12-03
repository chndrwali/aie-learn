import { Button } from "@/components/ui/button";
import { getSession } from "@/hooks/get-session";
import { PhaseMap } from "@/modules/learning/ui/components/phase-map";
import { caller } from "@/trpc/server";
import Link from "next/link";

/**
 * Landing (design.md bagian 5 dan 7.16): hero rata kiri, peta kurikulum,
 * daftar fase sebagai baris dari landing.outline, cara kerja dalam teks
 * biasa, dan footer atribusi MIT. Halaman publik tidak memuat isi atau
 * judul materi, hanya nomor, judul, tagline, dan jumlah materi per fase.
 * Semua angka datang dari data.
 */
export default async function HomePage() {
  const session = await getSession();
  const outline = await caller.landing.outline();

  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:underline"
      >
        Lompat ke konten
      </a>

      <header className="border-b">
        <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex min-h-11 items-center rounded-md text-base font-semibold tracking-[-0.01em] outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            AIE Learn
          </Link>
          <nav aria-label="Akun" className="flex items-center gap-2">
            {session ? (
              <Button
                asChild
                className="h-11 rounded-lg px-4 hover:bg-primary-hover md:h-10"
              >
                <Link href="/dashboard">Ke dashboard</Link>
              </Button>
            ) : (
              <>
                <Button
                  asChild
                  variant="ghost"
                  className="h-11 rounded-lg px-4 md:h-10"
                >
                  <Link href="/login">Masuk</Link>
                </Button>
                <Button
                  asChild
                  className="h-11 rounded-lg px-4 hover:bg-primary-hover md:h-10"
                >
                  <Link href="/register">Daftar</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main
        id="konten"
        className="mx-auto w-full max-w-[1120px] flex-1 px-4 sm:px-6"
      >
        <section aria-label="Pengantar" className="pt-12 sm:pt-16">
          <h1 className="max-w-2xl text-[34px] leading-[1.15] font-semibold tracking-[-0.01em] sm:text-5xl sm:leading-[1.1]">
            Pelajari AI engineering dari dasar, sampai agent.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {outline.totals.lessons} materi dalam {outline.totals.phases}{" "}
            fase, berbahasa Indonesia.{" "}
            {session
              ? "Progresmu tersimpan di akun."
              : "Masuk untuk mulai belajar."}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {session ? (
              <Button
                asChild
                className="h-11 rounded-lg px-4 hover:bg-primary-hover md:h-10"
              >
                <Link href="/dashboard">Ke dashboard</Link>
              </Button>
            ) : (
              <>
                <Button
                  asChild
                  className="h-11 rounded-lg px-4 hover:bg-primary-hover md:h-10"
                >
                  <Link href="/register">Daftar gratis</Link>
                </Button>
                <Link
                  href="/login"
                  className="flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Sudah punya akun? Masuk
                </Link>
              </>
            )}
          </div>
        </section>

        <section aria-label="Peta kurikulum" className="mt-16">
          <h2 className="text-xl font-semibold tracking-[-0.01em]">
            Peta kurikulum
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Fase tersusun mengikuti urutan belajarnya. Selesaikan satu fase,
            lanjut ke fase berikutnya.
          </p>
          <div className="mt-6">
            <PhaseMap phases={outline.phases} animate />
          </div>
        </section>

        <section aria-label="Isi kurikulum" className="mt-16">
          <h2 className="text-xl font-semibold tracking-[-0.01em]">
            Isi kurikulum
          </h2>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {outline.phases.map((phase) => (
              <li
                key={phase.number}
                className="flex min-h-14 items-center gap-4 py-3"
              >
                <span className="w-8 shrink-0 text-sm tabular-nums text-muted-foreground">
                  {String(phase.number).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">
                    {phase.title}
                  </span>
                  {phase.tagline ? (
                    <span className="mt-0.5 block text-[13px] leading-relaxed text-muted-foreground">
                      {phase.tagline}
                    </span>
                  ) : null}
                </span>
                <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                  {phase.lessonCount} materi
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Cara kerja" className="mt-16 pb-16">
          <h2 className="text-xl font-semibold tracking-[-0.01em]">
            Cara kerja
          </h2>
          <ol className="mt-4 max-w-xl space-y-4">
            <li className="flex gap-4">
              <span className="w-8 shrink-0 text-sm tabular-nums text-muted-foreground">
                1
              </span>
              <p className="text-sm leading-relaxed">
                <span className="font-medium">Baca materi.</span>{" "}
                <span className="text-muted-foreground">
                  Materi berbahasa Indonesia, dari dasar sampai capstone.
                  Istilah teknis yang sudah baku tetap Bahasa Inggris.
                </span>
              </p>
            </li>
            <li className="flex gap-4">
              <span className="w-8 shrink-0 text-sm tabular-nums text-muted-foreground">
                2
              </span>
              <p className="text-sm leading-relaxed">
                <span className="font-medium">Tandai selesai.</span>{" "}
                <span className="text-muted-foreground">
                  Progres tersimpan di akunmu, jadi bisa lanjut di perangkat
                  lain tanpa mengulang dari awal.
                </span>
              </p>
            </li>
            <li className="flex gap-4">
              <span className="w-8 shrink-0 text-sm tabular-nums text-muted-foreground">
                3
              </span>
              <p className="text-sm leading-relaxed">
                <span className="font-medium">Lanjutkan kapan saja.</span>{" "}
                <span className="text-muted-foreground">
                  Dashboard menunjukkan materi terakhir yang dibuka dan fase
                  yang sedang berjalan.
                </span>
              </p>
            </li>
          </ol>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto w-full max-w-[1120px] px-4 py-8 text-sm leading-relaxed text-muted-foreground sm:px-6">
          <p>
            Kurikulum oleh{" "}
            <a
              href="https://github.com/rohitg00/ai-engineering-from-scratch"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              rohitg00/ai-engineering-from-scratch
            </a>{" "}
            (lisensi MIT), diterjemahkan ke Bahasa Indonesia.
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <a
              href="https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/LICENSE"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              Lisensi MIT
            </a>
            <a
              href="https://github.com/chndrwali/aie-learn/blob/main/THIRD_PARTY_NOTICES.md"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              THIRD_PARTY_NOTICES.md
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

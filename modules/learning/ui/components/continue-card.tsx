"use client";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatLastViewed } from "@/modules/learning/lib/relative-time";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";

/**
 * Kartu "Lanjutkan belajar" (design.md 7.3), satu-satunya kartu besar di
 * dashboard. Pengguna baru melihat state kosong, bukan kartu berisi data
 * karangan. Seluruh kartu dan tombolnya menuju materi yang sama.
 */
export function ContinueCard() {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.progress.continue.queryOptions());
  const { data: phases } = useSuspenseQuery(
    trpc.catalog.phases.queryOptions(),
  );
  const { lesson, reason, lastViewedAt } = data;

  if (!lesson || reason === "all-done") {
    return (
      <section
        aria-label="Lanjutkan belajar"
        className="rounded-xl border bg-card p-6"
      >
        <p className="font-sans text-base font-medium">
          Semua materi sudah selesai.
        </p>
        <Button
          asChild
          variant="outline"
          className="mt-4 h-11 cursor-pointer rounded-lg border-input shadow-none sm:h-10"
        >
          <Link href="/curriculum">Lihat kurikulum</Link>
        </Button>
      </section>
    );
  }

  const href = `/learn/${lesson.phaseSlug}/${lesson.slug}`;

  if (reason === "start") {
    return (
      <section
        aria-label="Mulai belajar"
        className="rounded-xl border bg-card p-6"
      >
        <p className="font-sans text-base font-medium">
          Belum ada materi yang dibuka. Mulai dari Fase 0.
        </p>
        <Button
          asChild
          className="mt-4 h-11 cursor-pointer rounded-lg px-4 sm:h-10"
        >
          <Link href={href}>Mulai Fase 0</Link>
        </Button>
      </section>
    );
  }

  const phase = phases.find((item) => item.slug === lesson.phaseSlug);
  const phaseLabel =
    lesson.phaseNumber != null
      ? `Fase ${lesson.phaseNumber}${lesson.phaseTitle ? ` ${lesson.phaseTitle}` : ""}`
      : (lesson.phaseTitle ?? "Fase");
  const percent =
    phase && phase.lessonCount > 0
      ? Math.round((phase.completedCount / phase.lessonCount) * 100)
      : 0;

  return (
    <section
      aria-label="Lanjutkan belajar"
      className="relative rounded-xl border bg-card p-6"
    >
      <p className="font-sans text-[13px] font-medium text-muted-foreground">
        Lanjutkan belajar
      </p>
      <h2 className="mt-2 font-sans text-xl leading-[1.3] font-semibold tracking-[-0.01em]">
        <Link
          href={href}
          className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-background"
        >
          {lesson.title}
        </Link>
      </h2>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-sans text-sm text-muted-foreground">
        <span>{phaseLabel}</span>
        {reason === "resume" && lastViewedAt ? (
          <span>
            Terakhir dibuka {formatLastViewed(lastViewedAt, new Date())}
          </span>
        ) : (
          <span>Materi berikutnya yang belum selesai</span>
        )}
      </div>
      {phase ? (
        <div className="mt-5 max-w-md">
          <div className="flex items-baseline justify-between gap-3 font-sans text-[13px] tabular-nums text-muted-foreground">
            <span>
              {phase.completedCount} dari {phase.lessonCount} selesai
            </span>
            <span>{percent}%</span>
          </div>
          <Progress
            value={percent}
            aria-label={`Progress ${phaseLabel}: ${phase.completedCount} dari ${phase.lessonCount} selesai`}
            className="mt-2 h-1.5 bg-muted"
          />
        </div>
      ) : null}
      <span className="mt-6 inline-flex h-11 items-center rounded-lg bg-primary px-4 font-sans text-sm font-medium text-primary-foreground sm:h-10">
        Lanjutkan belajar
      </span>
    </section>
  );
}

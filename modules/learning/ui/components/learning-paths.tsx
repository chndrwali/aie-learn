"use client";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useTRPC } from "@/trpc/client";
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { ProgressMark, type LessonStatus } from "./progress-mark";

/**
 * Halaman Jalur belajar (gelombang 2, design.md bagian 2 dan 7.4): daftar
 * jalur berbentuk baris besar dengan garis pemisah, bukan kartu identik.
 * Jalur terpilih dibuka di bawahnya sebagai langkah fase vertikal
 * bernomor dengan status dan materi berikutnya per fase.
 *
 * Router paths didaftarkan ke _app.ts oleh parent saat integrasi, jadi
 * aksesnya lewat cast bertipe eksplisit di sini, mengikuti pola
 * learning-api.ts gelombang 1.
 */

type PathSummary = {
  slug: string;
  title: string;
  description: string;
  phaseNumbers: number[];
  totalLessons: number;
  completedLessons: number;
  percent: number;
  status: LessonStatus;
};

type PathNextLesson = {
  lessonSlug: string;
  phaseSlug: string;
  title: string;
  type: "LEARN" | "BUILD" | null;
  estimatedMinutes: number | null;
  status: LessonStatus;
};

type PathStep = {
  phaseNumber: number;
  phaseSlug: string;
  phaseTitle: string;
  tagline: string | null;
  totalLessons: number;
  completedLessons: number;
  percent: number;
  status: LessonStatus;
  nextLesson: PathNextLesson | null;
};

type PathDetail = PathSummary & {
  steps: PathStep[];
  nextLesson: PathNextLesson | null;
};

type PathsApi = {
  paths: {
    list: {
      queryOptions: () => UseQueryOptions<PathSummary[], Error>;
    };
    detail: {
      queryOptions: (
        input: { pathSlug: string },
        opts?: { enabled?: boolean },
      ) => UseQueryOptions<PathDetail, Error>;
    };
  };
};

const STATUS_TEXT: Record<"COMPLETED" | "IN_PROGRESS" | "NONE", string> = {
  COMPLETED: "Selesai",
  IN_PROGRESS: "Sedang dipelajari",
  NONE: "Belum dimulai",
};

function statusText(status: LessonStatus): string {
  return STATUS_TEXT[status ?? "NONE"];
}

function ProgressLine({
  label,
  completed,
  total,
  percent,
}: {
  label: string;
  completed: number;
  total: number;
  percent: number;
}) {
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <Progress
        value={percent}
        aria-label={`${label}: ${completed} dari ${total} materi selesai`}
        className="h-1.5 w-32 shrink-0 bg-muted sm:w-40"
      />
      <span className="font-sans text-[13px] tabular-nums text-muted-foreground">
        {completed} dari {total} selesai {percent}%
      </span>
    </span>
  );
}

export function LearningPaths() {
  const trpc = useTRPC() as unknown as PathsApi;
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const listQuery = useQuery(trpc.paths.list.queryOptions());
  const paths = listQuery.data ?? [];
  const activeSlug = selectedSlug ?? paths[0]?.slug ?? null;

  const detailQuery = useQuery(
    trpc.paths.detail.queryOptions(
      { pathSlug: activeSlug ?? "" },
      { enabled: activeSlug !== null },
    ),
  );

  if (listQuery.isPending) {
    return (
      <div className="mt-6 space-y-2" aria-label="Memuat jalur belajar">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-24 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (listQuery.isError) {
    return (
      <div className="mt-6 rounded-xl border p-6">
        <p className="font-sans text-sm">
          Jalur belajar gagal dimuat. Coba lagi.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-3 h-11 cursor-pointer rounded-lg border-input sm:h-10"
          onClick={() => void listQuery.refetch()}
        >
          Coba lagi
        </Button>
      </div>
    );
  }

  if (paths.length === 0) {
    return (
      <div className="mt-6 rounded-xl border p-6">
        <p className="font-sans text-sm">
          Belum ada jalur belajar. Mulai dari kurikulum saja dulu.
        </p>
        <Button asChild className="mt-4 h-11 cursor-pointer rounded-lg sm:h-10">
          <Link href="/curriculum">Lihat kurikulum</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <ul className="divide-y border-y">
        {paths.map((path) => {
          const isActive = path.slug === activeSlug;
          return (
            <li key={path.slug}>
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedSlug(path.slug)}
                className={`block w-full px-3 py-5 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${
                  isActive ? "bg-accent" : ""
                }`}
              >
                <span className="flex items-start gap-3">
                  <span className="mt-1">
                    <ProgressMark status={path.status} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-sans text-base font-semibold">
                      {path.title}
                    </span>
                    <span className="mt-1 block max-w-[68ch] font-sans text-sm text-muted-foreground">
                      {path.description}
                    </span>
                    <span className="mt-2 block font-sans text-[13px] tabular-nums text-muted-foreground">
                      Fase {path.phaseNumbers.join(", ")} {statusText(path.status)}
                    </span>
                    <span className="mt-2 block">
                      <ProgressLine
                        label={`Progres jalur ${path.title}`}
                        completed={path.completedLessons}
                        total={path.totalLessons}
                        percent={path.percent}
                      />
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <section aria-label="Detail jalur terpilih" className="mt-10">
        {detailQuery.isPending ? (
          <div className="space-y-2" aria-label="Memuat detail jalur">
            <Skeleton className="h-7 w-64 max-w-full" />
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : detailQuery.isError || !detailQuery.data ? (
          <div className="rounded-xl border p-6">
            <p className="font-sans text-sm">
              Detail jalur gagal dimuat. Coba lagi.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-3 h-11 cursor-pointer rounded-lg border-input sm:h-10"
              onClick={() => void detailQuery.refetch()}
            >
              Coba lagi
            </Button>
          </div>
        ) : (
          <PathDetailView detail={detailQuery.data} />
        )}
      </section>
    </div>
  );
}

function PathDetailView({ detail }: { detail: PathDetail }) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-sans text-xl font-semibold tracking-[-0.01em]">
            {detail.title}
          </h2>
          <p className="mt-1 font-sans text-sm tabular-nums text-muted-foreground">
            {statusText(detail.status)} {detail.completedLessons} dari{" "}
            {detail.totalLessons} materi selesai {detail.percent}%
          </p>
        </div>
        {detail.nextLesson ? (
          <Button asChild className="h-11 shrink-0 cursor-pointer rounded-lg sm:h-10">
            <Link
              href={`/learn/${detail.nextLesson.phaseSlug}/${detail.nextLesson.lessonSlug}`}
            >
              Lanjutkan jalur
            </Link>
          </Button>
        ) : (
          <p className="font-sans text-sm font-medium">
            Semua materi di jalur ini sudah selesai.
          </p>
        )}
      </div>

      <ol className="mt-6">
        {detail.steps.map((step, index) => (
          <li key={step.phaseSlug} className="relative flex gap-4 pb-8 last:pb-0">
            {index < detail.steps.length - 1 ? (
              <span
                aria-hidden
                className="absolute top-10 left-4 h-[calc(100%-2.5rem)] w-px bg-border"
              />
            ) : null}
            <span
              aria-hidden
              className={`relative flex size-8 shrink-0 items-center justify-center rounded-full border font-sans text-sm tabular-nums ${
                step.status === "COMPLETED"
                  ? "border-primary bg-primary font-medium text-primary-foreground"
                  : "border-input bg-background text-muted-foreground"
              }`}
            >
              {index + 1}
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <Link
                  href={`/curriculum/${step.phaseSlug}`}
                  className="font-sans text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Fase {step.phaseNumber} {step.phaseTitle}
                </Link>
                <span className="font-sans text-[13px] text-muted-foreground">
                  {statusText(step.status)}
                </span>
              </div>
              <div className="mt-2">
                <ProgressLine
                  label={`Progres Fase ${step.phaseNumber} ${step.phaseTitle}`}
                  completed={step.completedLessons}
                  total={step.totalLessons}
                  percent={step.percent}
                />
              </div>
              {step.nextLesson ? (
                <p className="mt-2 font-sans text-sm text-muted-foreground">
                  Materi berikutnya{" "}
                  <Link
                    href={`/learn/${step.nextLesson.phaseSlug}/${step.nextLesson.lessonSlug}`}
                    className="font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {step.nextLesson.title}
                  </Link>
                  {step.nextLesson.estimatedMinutes ? (
                    <span className="tabular-nums">
                      {" "}
                      {step.nextLesson.estimatedMinutes} menit
                    </span>
                  ) : null}
                </p>
              ) : (
                <p className="mt-2 font-sans text-sm text-muted-foreground">
                  Semua materi fase ini sudah selesai.
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

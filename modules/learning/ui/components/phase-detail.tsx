"use client";

import { Progress } from "@/components/ui/progress";
import { summarizeLessonStatuses } from "@/modules/learning/lib/progress";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { LessonRow } from "./lesson-row";

/**
 * Isi halaman fase (design.md 7.4): header fase dan daftar materi urut
 * berbentuk baris dengan status, badge jenis, bahasa, dan estimasi waktu.
 */
export function PhaseDetail({ phaseSlug }: { phaseSlug: string }) {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(
    trpc.catalog.phase.queryOptions({ phaseSlug }),
  );
  const { completed, total, percent } = summarizeLessonStatuses(
    data.lessons.map((lesson) => lesson.status),
  );

  return (
    <div>
      <p className="font-sans text-sm tabular-nums text-muted-foreground">
        Fase {data.phase.number}
      </p>
      <h1 className="mt-1 font-sans text-2xl leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[28px]">
        {data.phase.title}
      </h1>
      {data.phase.tagline ? (
        <p className="mt-2 max-w-[68ch] font-sans text-sm text-muted-foreground">
          {data.phase.tagline}
        </p>
      ) : null}
      <div className="mt-5 max-w-xl">
        <div className="flex items-baseline justify-between gap-3 font-sans text-sm tabular-nums text-muted-foreground">
          <p>
            {completed} dari {total} selesai
          </p>
          <span>{percent}%</span>
        </div>
        <Progress
          value={percent}
          aria-label={`Progress ${data.phase.title}: ${completed} dari ${total} selesai`}
          className="mt-2 h-1.5 bg-muted"
        />
      </div>
      {data.lessons.length === 0 ? (
        <p className="mt-8 rounded-xl border p-6 font-sans text-sm">
          Fase ini belum punya materi aktif.
        </p>
      ) : (
        <ul className="mt-8 divide-y border-y">
          {data.lessons.map((lesson) => (
            <li key={lesson.id}>
              <LessonRow phaseSlug={phaseSlug} lesson={lesson} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import { PhaseList } from "@/modules/learning/ui/components/phase-list";
import { HydrateClient, caller, prefetch, trpc } from "@/trpc/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kurikulum",
  description: "Semua fase dan materi AI engineering di AIE Learn.",
};

/** Daftar semua fase aktif (FR-004), urut nomor, dengan progres user. */
export default async function CurriculumPage() {
  const phases = await caller.catalog.phases();
  const totalLessons = phases.reduce((s, p) => s + p.lessonCount, 0);
  await prefetch(trpc.catalog.phases.queryOptions());

  return (
    <HydrateClient>
      <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="font-sans text-2xl leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[28px]">
          Kurikulum
        </h1>
        <p className="mt-2 font-sans text-sm tabular-nums text-muted-foreground">
          {totalLessons} materi dalam {phases.length} fase, dari dasar sampai
          capstone.
        </p>
        <div className="mt-6">
          <PhaseList showTagline filterable />
        </div>
      </div>
    </HydrateClient>
  );
}

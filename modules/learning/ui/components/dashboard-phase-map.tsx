"use client";

import { derivePhaseStatus } from "@/modules/learning/lib/progress";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PhaseMap } from "./phase-map";
import { ProgressMark } from "./progress-mark";

/**
 * Peta kurikulum di dashboard: simpul memakai status progress pengguna dan
 * menaut ke halaman fase. Keterangan status ditulis sebagai teks, bukan
 * hanya bentuk dan warna.
 */
export function DashboardPhaseMap() {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.catalog.phases.queryOptions());
  const statuses = new Map(
    data.map((phase) => [
      phase.number,
      {
        status: derivePhaseStatus(phase.completedCount, phase.lessonCount),
        completed: phase.completedCount,
        total: phase.lessonCount,
      },
    ]),
  );
  return (
    <div>
      <PhaseMap phases={data} statuses={statuses} interactive />
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 font-sans text-[13px] text-muted-foreground">
        <li className="flex items-center gap-2">
          <ProgressMark status={null} /> Belum dimulai
        </li>
        <li className="flex items-center gap-2">
          <ProgressMark status="IN_PROGRESS" /> Sedang dipelajari
        </li>
        <li className="flex items-center gap-2">
          <ProgressMark status="COMPLETED" /> Selesai
        </li>
      </ul>
    </div>
  );
}

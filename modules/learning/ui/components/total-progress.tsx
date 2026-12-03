"use client";

import { Progress } from "@/components/ui/progress";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";

/** Progress total di dashboard (design.md 7.7): persen besar dan hitungan dari data. */
export function TotalProgress() {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.progress.overview.queryOptions());
  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <h2 className="font-sans text-base font-semibold">Progress total</h2>
        <span className="font-sans text-[32px] leading-[1.1] font-semibold tabular-nums">
          {data.percent}%
        </span>
      </div>
      <Progress
        value={data.percent}
        aria-label={`Progress total: ${data.completed} dari ${data.totalLessons} selesai`}
        className="mt-3 h-1.5 bg-muted"
      />
      <p className="mt-2 font-sans text-sm tabular-nums text-muted-foreground">
        {data.completed} dari {data.totalLessons} materi selesai
      </p>
    </div>
  );
}

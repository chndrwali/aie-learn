"use client";

import { formatLastViewed } from "@/modules/learning/lib/relative-time";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ProgressMark } from "./progress-mark";

/** Aktivitas terakhir di dashboard, dari progress.overview. */
export function RecentActivity() {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.progress.overview.queryOptions());

  if (data.recent.length === 0) {
    return (
      <p className="font-sans text-sm text-muted-foreground">
        Belum ada aktivitas.
      </p>
    );
  }

  return (
    <ul className="divide-y border-y">
      {data.recent.map((item) => (
        <li key={item.lessonId}>
          <Link
            href={`/learn/${item.phaseSlug}/${item.slug}`}
            className="flex min-h-14 items-center gap-3 px-3 py-3 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:min-h-12"
          >
            <ProgressMark status={item.status} />
            <span className="min-w-0 flex-1 truncate font-sans text-sm">
              {item.title}
            </span>
            <span className="shrink-0 font-sans text-[13px] tabular-nums text-muted-foreground">
              {formatLastViewed(item.lastViewedAt, new Date())}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

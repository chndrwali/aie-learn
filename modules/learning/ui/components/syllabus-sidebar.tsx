"use client";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { summarizeLessonStatuses } from "@/modules/learning/lib/progress";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { List } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProgressMark } from "./progress-mark";

/**
 * Daftar materi fase aktif dengan penanda progres (T8). Desktop: kolom kiri
 * 260px (DESIGN.md §4). Mobile (< lg): tombol "Daftar materi" membuka Sheet.
 * Header menampilkan "X dari Y selesai" + progress bar (role progressbar
 * bawaan Radix).
 */
export function SyllabusSidebar({
  phaseSlug,
  currentSlug,
}: {
  phaseSlug: string;
  currentSlug: string;
}) {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(
    trpc.lesson.syllabus.queryOptions({ phaseSlug }),
  );
  const [open, setOpen] = useState(false);
  const { completed, total, percent } = summarizeLessonStatuses(
    data.lessons.map((lesson) => lesson.status),
  );

  const list = (
    <nav aria-label="Daftar materi fase ini">
      <p className="font-sans text-sm font-semibold">{data.phase.title}</p>
      <p className="mt-0.5 font-sans text-[13px] tabular-nums text-muted-foreground">
        Fase {data.phase.number}
      </p>
      <p className="mt-3 mb-1.5 font-sans text-[13px] tabular-nums text-muted-foreground">
        {completed} dari {total} selesai
      </p>
      <Progress
        value={percent}
        aria-label={`Progress fase: ${completed} dari ${total} selesai`}
        className="mb-4 h-1.5 bg-muted"
      />
      <ul className="space-y-1">
        {data.lessons.map((lesson) => {
          const isActive = lesson.slug === currentSlug;
          return (
            <li key={lesson.id}>
              <Link
                href={`/learn/${phaseSlug}/${lesson.slug}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`flex min-h-11 items-start gap-2 rounded-lg px-2 py-2 font-sans text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset lg:min-h-0 ${
                  isActive
                    ? "bg-accent font-medium text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <span className="mt-0.5 flex shrink-0">
                  <ProgressMark status={lesson.status} />
                </span>
                <span className="shrink-0 font-sans text-[13px] leading-5 tabular-nums">
                  {String(lesson.number).padStart(2, "0")}
                </span>
                <span className="min-w-0">{lesson.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  return (
    <>
      <aside className="hidden w-[260px] shrink-0 lg:block">
        <div className="sticky top-14 h-[calc(100svh-3.5rem)] overflow-y-auto border-r px-4 py-6">
          {list}
        </div>
      </aside>
      <div className="px-4 pt-4 lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="h-11 w-full cursor-pointer justify-start gap-2 rounded-lg border-input shadow-none">
              <List className="size-4" />
              Daftar materi
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[min(85vw,320px)] overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="text-left font-sans">
                {data.phase.title}
              </SheetTitle>
            </SheetHeader>
            <div className="px-4 pb-6">{list}</div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}

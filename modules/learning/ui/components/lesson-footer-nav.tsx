"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MarkCompleteButton } from "./mark-complete-button";
import type { LessonStatus } from "./progress-mark";

export type FooterNavLesson = {
  slug: string;
  phaseSlug: string;
  title: string;
};

/**
 * Navigasi bawah materi (design.md 7.14 dan 9): "Sebelumnya" di kiri,
 * tombol utama "Selesai dan lanjut" di kanan. Materi yang sudah selesai
 * menampilkan "Batalkan selesai" sebagai aksi sekunder dan tombol lanjut
 * tetap tersedia. Di mobile bar ini menempel di atas bottom nav shell
 * (56px ditambah safe area bawah), di desktop kembali ke aliran konten.
 */
export function LessonFooterNav({
  lessonId,
  phaseSlug,
  status: initialStatus,
  prev,
  next,
}: {
  lessonId: string;
  phaseSlug: string;
  status: LessonStatus;
  prev: FooterNavLesson | null;
  next: FooterNavLesson | null;
}) {
  const [status, setStatus] = useState<LessonStatus>(initialStatus);
  const [showDone, setShowDone] = useState(false);
  const completed = status === "COMPLETED";

  return (
    <div className="mt-12">
      {showDone ? (
        <div className="mb-6 rounded-xl border bg-muted p-4 font-sans">
          <p className="text-sm font-medium">Semua materi sudah selesai.</p>
          <Button
            asChild
            variant="outline"
            className="mt-3 h-11 cursor-pointer rounded-lg border-input bg-card shadow-none sm:h-10"
          >
            <Link href="/dashboard">Kembali ke dashboard</Link>
          </Button>
        </div>
      ) : null}
      <nav
        aria-label="Navigasi materi"
        className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-10 -mx-4 flex items-center gap-2 border-t bg-background px-4 py-3 sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:gap-3 lg:px-0 lg:pt-6 lg:pb-0"
      >
        {prev ? (
          <Button
            variant="outline"
            asChild
            className="h-11 min-w-0 shrink cursor-pointer rounded-lg border-input px-3 shadow-none sm:h-10 sm:max-w-[32%] sm:px-4"
          >
            <Link
              href={`/learn/${prev.phaseSlug}/${prev.slug}`}
              aria-label={`Sebelumnya: ${prev.title}`}
            >
              <ChevronLeft className="size-4 shrink-0" aria-hidden />
              <span className="truncate">
                <span className="sm:hidden">Sebelumnya</span>
                <span className="hidden sm:inline">
                  Sebelumnya: {prev.title}
                </span>
              </span>
            </Link>
          </Button>
        ) : (
          <span className="shrink-0" />
        )}
        <span className="flex-1 lg:hidden" />
        <MarkCompleteButton
          lessonId={lessonId}
          phaseSlug={phaseSlug}
          status={status}
          onStatusChange={setStatus}
          next={next}
          onMarkedLast={() => setShowDone(true)}
          onUnmarked={() => setShowDone(false)}
        />
        {completed && next ? (
          <Button
            asChild
            className="h-11 min-w-0 shrink cursor-pointer rounded-lg px-3 sm:h-10 sm:max-w-[32%] sm:px-4"
          >
            <Link
              href={`/learn/${next.phaseSlug}/${next.slug}`}
              aria-label={`Berikutnya: ${next.title}`}
            >
              <span className="truncate">
                <span className="sm:hidden">Berikutnya</span>
                <span className="hidden sm:inline">
                  Berikutnya: {next.title}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0" aria-hidden />
            </Link>
          </Button>
        ) : null}
      </nav>
    </div>
  );
}

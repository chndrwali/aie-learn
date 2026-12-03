import { Progress } from "@/components/ui/progress";
import { derivePhaseStatus } from "@/modules/learning/lib/progress";
import Link from "next/link";
import { ProgressMark } from "./progress-mark";

const STATUS_TEXT = {
  COMPLETED: "Selesai",
  IN_PROGRESS: "Sedang dipelajari",
  NONE: "Belum dimulai",
} as const;

/**
 * Satu baris fase (design.md 7.4): penanda status, nomor dua digit, judul,
 * hitungan, progress bar ramping, dan persen. Baris, bukan kartu.
 */
export function PhaseRow({
  number,
  slug,
  title,
  tagline,
  lessonCount,
  completedCount,
  showTagline = false,
}: {
  number: number;
  slug: string;
  title: string;
  tagline: string | null;
  lessonCount: number;
  completedCount: number;
  showTagline?: boolean;
}) {
  const percent =
    lessonCount === 0 ? 0 : Math.round((completedCount / lessonCount) * 100);
  const status = derivePhaseStatus(completedCount, lessonCount);
  return (
    <Link
      href={`/curriculum/${slug}`}
      className="flex min-h-14 items-center gap-3 px-3 py-3 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:min-h-12"
    >
      <ProgressMark status={status} />
      <span className="shrink-0 font-sans text-sm tabular-nums text-muted-foreground">
        {String(number).padStart(2, "0")}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-sans text-sm font-medium">
          {title}
        </span>
        {showTagline && tagline ? (
          <span className="block truncate font-sans text-[13px] text-muted-foreground">
            {tagline}
          </span>
        ) : null}
        <span className="mt-0.5 block font-sans text-[13px] tabular-nums text-muted-foreground sm:hidden">
          {STATUS_TEXT[status ?? "NONE"]} {completedCount} dari {lessonCount}{" "}
          selesai {percent}%
        </span>
      </span>
      <span className="hidden shrink-0 font-sans text-[13px] tabular-nums text-muted-foreground sm:block">
        {completedCount} dari {lessonCount} selesai
      </span>
      <Progress
        value={percent}
        aria-label={`Progress ${title}: ${completedCount} dari ${lessonCount} selesai`}
        className="hidden h-1.5 w-24 shrink-0 bg-muted md:block"
      />
      <span className="hidden w-10 shrink-0 text-right font-sans text-sm tabular-nums text-muted-foreground sm:block">
        {percent}%
      </span>
    </Link>
  );
}

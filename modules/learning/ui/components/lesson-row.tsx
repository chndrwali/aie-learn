import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ProgressMark, type LessonStatus } from "./progress-mark";

const STATUS_TEXT = {
  COMPLETED: "Selesai",
  IN_PROGRESS: "Sedang dipelajari",
  NONE: "Belum dimulai",
} as const;

/**
 * Satu baris materi di halaman fase (design.md 7.4): penanda status, nomor
 * urut, judul, badge jenis, bahasa, dan estimasi waktu. Atribut dipisahkan
 * jarak, bukan titik tengah. Di mobile judul di atas dan meta di bawah.
 */
export function LessonRow({
  phaseSlug,
  lesson,
}: {
  phaseSlug: string;
  lesson: {
    slug: string;
    number: number;
    title: string;
    type: "LEARN" | "BUILD" | null;
    languages: string[];
    estimatedMinutes: number | null;
    status: LessonStatus;
  };
}) {
  return (
    <Link
      href={`/learn/${phaseSlug}/${lesson.slug}`}
      className="flex min-h-14 flex-col justify-center gap-1 px-3 py-3 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:min-h-12 sm:flex-row sm:items-center sm:gap-3"
    >
      <span className="flex min-w-0 flex-1 items-center gap-3">
        <ProgressMark status={lesson.status} />
        <span className="shrink-0 font-sans text-[13px] tabular-nums text-muted-foreground">
          {String(lesson.number).padStart(2, "0")}
        </span>
        <span className="min-w-0 truncate font-sans text-sm font-medium">
          {lesson.title}
        </span>
      </span>
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-10 font-sans text-[13px] text-muted-foreground sm:pl-0">
        <span>{STATUS_TEXT[lesson.status ?? "NONE"]}</span>
        <Badge
          variant="outline"
          className={`rounded-md ${
            lesson.type === "BUILD"
              ? "border-primary text-accent-foreground"
              : ""
          }`}
        >
          {lesson.type === "BUILD" ? "Praktik" : "Konsep"}
        </Badge>
        {lesson.languages.length > 0 ? (
          <span>{lesson.languages.join(", ")}</span>
        ) : null}
        {lesson.estimatedMinutes != null ? (
          <span className="tabular-nums">{lesson.estimatedMinutes} menit</span>
        ) : null}
      </span>
    </Link>
  );
}

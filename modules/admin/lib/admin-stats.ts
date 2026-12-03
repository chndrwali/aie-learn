/**
 * Logika murni admin: persen penyelesaian fase, ringkasan report sync
 * yang aman ditampilkan, dan aturan tidak mengelola diri sendiri.
 */

export function phaseCompletionPercent(input: {
  completedTotal: number;
  starters: number;
  lessonCount: number;
}): number {
  const denominator = input.starters * input.lessonCount;
  if (denominator <= 0) return 0;
  const percent = (input.completedTotal / denominator) * 100;
  return Math.min(100, Math.round(percent * 10) / 10);
}

const REPORT_KEYS = [
  "added",
  "updated",
  "unchanged",
  "deactivated",
  "translated",
  "untranslated",
  "durationMs",
] as const;

export type SyncReportSummary = Partial<
  Record<(typeof REPORT_KEYS)[number], number>
>;

/** Hanya angka dari kunci yang dikenal; isi report lain tidak diteruskan. */
export function summarizeSyncReport(report: unknown): SyncReportSummary {
  if (!report || typeof report !== "object" || Array.isArray(report)) {
    return {};
  }
  const source = report as Record<string, unknown>;
  const summary: SyncReportSummary = {};
  for (const key of REPORT_KEYS) {
    const value = source[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      summary[key] = value;
    }
  }
  return summary;
}

export function isSelfTarget(actorId: string, targetId: string): boolean {
  return actorId === targetId;
}

export function clampPage(page: number, totalPages: number): number {
  if (totalPages < 1) return 1;
  return Math.min(Math.max(1, Math.floor(page)), totalPages);
}

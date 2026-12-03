/**
 * Logika murni aktivitas belajar: streak, heatmap, target mingguan.
 *
 * Batas hari memakai WIB (Asia/Jakarta, UTC+7 tetap, tanpa DST), sesuai
 * design.md 7.7. Hari direpresentasikan sebagai kunci "YYYY-MM-DD" dalam
 * WIB supaya perhitungan tidak tergantung timezone server atau browser.
 * Pure function, tanpa I/O. Diuji di activity.test.ts.
 */

export const WEEKLY_TARGET_DAYS = 5;
export const HEATMAP_DAYS = 84;

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Kunci hari WIB ("YYYY-MM-DD") untuk sebuah instant. */
export function wibDayKey(date: Date): string {
  const shifted = new Date(date.getTime() + WIB_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const day = String(shifted.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Instant awal dan akhir (eksklusif) hari WIB yang memuat `date`. */
export function wibDayBounds(date: Date): { start: Date; end: Date } {
  const key = wibDayKey(date);
  const startMs = dayKeyToEpochMs(key) - WIB_OFFSET_MS;
  return { start: new Date(startMs), end: new Date(startMs + DAY_MS) };
}

function dayKeyToEpochMs(key: string): number {
  const [year, month, day] = key.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function epochMsToDayKey(ms: number): string {
  const date = new Date(ms);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Kunci hari yang digeser `delta` hari (negatif untuk mundur). */
export function addDaysToKey(key: string, delta: number): string {
  return epochMsToDayKey(dayKeyToEpochMs(key) + delta * DAY_MS);
}

/**
 * Hitungan aktivitas per hari WIB dari log, digabung data lama.
 *
 * `logDates` dihitung apa adanya. `legacyDates` (lastViewedAt dan
 * completedAt dari LessonProgress sebelum log aktivitas ada) hanya
 * memastikan harinya terhitung minimal 1, supaya pengguna lama tidak
 * mulai dari nol dan hari yang sama tidak terhitung ganda.
 */
export function mergeDayCounts(
  logDates: readonly Date[],
  legacyDates: readonly (Date | null)[],
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const date of logDates) {
    const key = wibDayKey(date);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  for (const date of legacyDates) {
    if (!date) continue;
    const key = wibDayKey(date);
    if (!counts.has(key)) counts.set(key, 1);
  }
  return counts;
}

/**
 * Streak saat ini: hari aktif berurutan yang berakhir hari ini, atau
 * kemarin bila hari ini belum aktif (streak masih hidup). Selain itu 0.
 */
export function currentStreak(
  activeDays: ReadonlySet<string> | readonly string[],
  todayKey: string,
): number {
  const active = new Set(activeDays);
  let cursor = active.has(todayKey)
    ? todayKey
    : active.has(addDaysToKey(todayKey, -1))
      ? addDaysToKey(todayKey, -1)
      : null;
  if (!cursor) return 0;
  let streak = 0;
  while (active.has(cursor)) {
    streak += 1;
    cursor = addDaysToKey(cursor, -1);
  }
  return streak;
}

export type HeatmapDay = { day: string; count: number };

/** Deret `days` hari berakhir hari ini, dari yang terlama. */
export function buildHeatmap(
  countsByDay: ReadonlyMap<string, number>,
  todayKey: string,
  days: number = HEATMAP_DAYS,
): HeatmapDay[] {
  const out: HeatmapDay[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = addDaysToKey(todayKey, -offset);
    out.push({ day, count: countsByDay.get(day) ?? 0 });
  }
  return out;
}

export type WeeklyDay = {
  day: string;
  active: boolean;
  isToday: boolean;
  isFuture: boolean;
};

export type WeeklyTarget = {
  activeDays: number;
  target: number;
  weekStart: string;
  weekEnd: string;
  days: WeeklyDay[];
};

/** Target mingguan: hari aktif Senin sampai Minggu WIB minggu ini. */
export function weeklyTarget(
  activeDays: ReadonlySet<string> | readonly string[],
  todayKey: string,
  target: number = WEEKLY_TARGET_DAYS,
): WeeklyTarget {
  const active = new Set(activeDays);
  const dayOfWeek = new Date(dayKeyToEpochMs(todayKey)).getUTCDay();
  const mondayOffset = (dayOfWeek + 6) % 7;
  const weekStart = addDaysToKey(todayKey, -mondayOffset);
  const days: WeeklyDay[] = [];
  for (let i = 0; i < 7; i += 1) {
    const day = addDaysToKey(weekStart, i);
    days.push({
      day,
      active: active.has(day) && day <= todayKey,
      isToday: day === todayKey,
      isFuture: day > todayKey,
    });
  }
  return {
    activeDays: days.filter((d) => d.active).length,
    target,
    weekStart,
    weekEnd: addDaysToKey(weekStart, 6),
    days,
  };
}

export type ActivitySummary = {
  hasActivity: boolean;
  activeToday: boolean;
  streak: number;
  totalActiveDays: number;
  heatmap: HeatmapDay[];
  weekly: WeeklyTarget;
};

/** Ringkasan lengkap dari hitungan per hari, relatif terhadap `now`. */
export function summarizeActivity(
  countsByDay: ReadonlyMap<string, number>,
  now: Date,
): ActivitySummary {
  const todayKey = wibDayKey(now);
  const activeDays = [...countsByDay.entries()]
    .filter(([, count]) => count > 0)
    .map(([day]) => day);
  return {
    hasActivity: activeDays.length > 0,
    activeToday: (countsByDay.get(todayKey) ?? 0) > 0,
    streak: currentStreak(activeDays, todayKey),
    totalActiveDays: activeDays.length,
    heatmap: buildHeatmap(countsByDay, todayKey),
    weekly: weeklyTarget(activeDays, todayKey),
  };
}

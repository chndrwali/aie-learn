import prisma from "@/lib/prisma";
import {
  mergeDayCounts,
  summarizeActivity,
} from "@/modules/learning/lib/activity";

/**
 * activity.summary: streak, heatmap 12 minggu, dan target mingguan dari
 * log LearningActivity, digabung hari aktif lama dari LessonProgress
 * (lastViewedAt dan completedAt) supaya pengguna lama tidak mulai dari
 * nol. Penggabungan dan dedupe per hari ada di lib/activity.ts.
 */
export async function getActivitySummary(userId: string) {
  const [log, legacy] = await Promise.all([
    prisma.learningActivity.findMany({
      where: { userId },
      select: { createdAt: true },
    }),
    prisma.lessonProgress.findMany({
      where: { userId },
      select: { lastViewedAt: true, completedAt: true },
    }),
  ]);

  const counts = mergeDayCounts(
    log.map((row) => row.createdAt),
    legacy.flatMap((row) => [row.lastViewedAt, row.completedAt]),
  );
  return summarizeActivity(counts, new Date());
}

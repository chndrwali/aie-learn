import prisma from "@/lib/prisma";
import {
  LEARNING_PATHS,
  allPathPhaseNumbers,
  getLearningPath,
  type LearningPath,
} from "@/modules/learning/lib/learning-paths";
import type { ProgressStatusValue } from "@/modules/learning/lib/progress";
import { TRPCError } from "@trpc/server";

/**
 * Jalur belajar (gelombang 2). Config statis di lib/learning-paths.ts
 * menyusun ulang fase yang sudah ada; server memetakan nomor fase ke fase
 * dan materi asli di database, lalu menghitung progres user per jalur.
 * userId selalu dari session, diteruskan router.
 */

export type PathStatus = ProgressStatusValue | null;

function percent(completed: number, total: number): number {
  return total === 0 ? 0 : Math.round((completed / total) * 100);
}

function deriveStatus(
  completed: number,
  total: number,
  hasInProgress: boolean,
): PathStatus {
  if (total > 0 && completed >= total) return "COMPLETED";
  if (completed > 0 || hasInProgress) return "IN_PROGRESS";
  return null;
}

type PhaseCounts = {
  total: number;
  completed: number;
  hasInProgress: boolean;
};

/**
 * Hitungan materi per nomor fase untuk sekumpulan fase: tiga query total
 * (fase, total materi per fase, progres user di fase itu), tanpa query per
 * materi atau per fase.
 */
async function getPhaseCounts(
  userId: string,
  phaseNumbers: readonly number[],
) {
  const [phases, totals, progress] = await Promise.all([
    prisma.phase.findMany({
      where: { isActive: true, number: { in: [...phaseNumbers] } },
      orderBy: { number: "asc" },
      select: { id: true, number: true, slug: true, title: true, tagline: true },
    }),
    prisma.lesson.groupBy({
      by: ["phaseId"],
      where: {
        isActive: true,
        phase: { isActive: true, number: { in: [...phaseNumbers] } },
      },
      _count: { _all: true },
    }),
    prisma.lessonProgress.findMany({
      where: {
        userId,
        lesson: {
          isActive: true,
          phase: { isActive: true, number: { in: [...phaseNumbers] } },
        },
      },
      select: { status: true, lesson: { select: { phaseId: true } } },
    }),
  ]);

  const totalByPhaseId = new Map(totals.map((t) => [t.phaseId, t._count._all]));
  const countsByPhaseId = new Map<string, PhaseCounts>();
  for (const phase of phases) {
    countsByPhaseId.set(phase.id, {
      total: totalByPhaseId.get(phase.id) ?? 0,
      completed: 0,
      hasInProgress: false,
    });
  }
  for (const row of progress) {
    const counts = countsByPhaseId.get(row.lesson.phaseId);
    if (!counts) continue;
    if (row.status === "COMPLETED") counts.completed += 1;
    else counts.hasInProgress = true;
  }

  return { phases, countsByPhaseId };
}

function summarizePath(
  path: LearningPath,
  phases: Awaited<ReturnType<typeof getPhaseCounts>>["phases"],
  countsByPhaseId: Map<string, PhaseCounts>,
) {
  const phaseByNumber = new Map(phases.map((phase) => [phase.number, phase]));
  let total = 0;
  let completed = 0;
  let hasInProgress = false;
  for (const phaseNumber of path.phaseNumbers) {
    const phase = phaseByNumber.get(phaseNumber);
    if (!phase) continue;
    const counts = countsByPhaseId.get(phase.id);
    if (!counts) continue;
    total += counts.total;
    completed += counts.completed;
    hasInProgress = hasInProgress || counts.hasInProgress;
  }
  return {
    slug: path.slug,
    title: path.title,
    description: path.description,
    phaseNumbers: [...path.phaseNumbers],
    totalLessons: total,
    completedLessons: completed,
    percent: percent(completed, total),
    status: deriveStatus(completed, total, hasInProgress),
  };
}

/**
 * paths.list: semua jalur config beserta progres user di jalur itu
 * (materi selesai dari total materi fase-fase jalur).
 */
export async function listLearningPaths(userId: string) {
  const { phases, countsByPhaseId } = await getPhaseCounts(
    userId,
    allPathPhaseNumbers(),
  );
  return LEARNING_PATHS.map((path) =>
    summarizePath(path, phases, countsByPhaseId),
  );
}

/**
 * paths.detail: satu jalur dengan langkah fase berurutan. Tiap langkah
 * berisi progres fase dan materi berikutnya yang belum selesai di fase
 * itu. `nextLesson` jalur adalah materi belum selesai pertama mengikuti
 * urutan fase jalur, untuk tombol "Lanjutkan jalur".
 */
export async function getLearningPathDetail(userId: string, pathSlug: string) {
  const path = getLearningPath(pathSlug);
  if (!path) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Jalur belajar tidak ditemukan.",
    });
  }

  const [{ phases, countsByPhaseId }, lessons, progress] = await Promise.all([
    getPhaseCounts(userId, path.phaseNumbers),
    prisma.lesson.findMany({
      where: {
        isActive: true,
        phase: { isActive: true, number: { in: [...path.phaseNumbers] } },
      },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        slug: true,
        title: true,
        type: true,
        estimatedMinutes: true,
        phaseId: true,
      },
    }),
    prisma.lessonProgress.findMany({
      where: {
        userId,
        lesson: {
          isActive: true,
          phase: { isActive: true, number: { in: [...path.phaseNumbers] } },
        },
      },
      select: { lessonId: true, status: true },
    }),
  ]);

  const statusByLessonId = new Map(progress.map((row) => [row.lessonId, row.status]));
  const phaseByNumber = new Map(phases.map((phase) => [phase.number, phase]));
  const lessonsByPhaseId = new Map<string, typeof lessons>();
  for (const lesson of lessons) {
    const list = lessonsByPhaseId.get(lesson.phaseId) ?? [];
    list.push(lesson);
    lessonsByPhaseId.set(lesson.phaseId, list);
  }

  const steps = path.phaseNumbers.flatMap((phaseNumber) => {
    const phase = phaseByNumber.get(phaseNumber);
    if (!phase) return [];
    const counts = countsByPhaseId.get(phase.id) ?? {
      total: 0,
      completed: 0,
      hasInProgress: false,
    };
    const next = (lessonsByPhaseId.get(phase.id) ?? []).find(
      (lesson) => statusByLessonId.get(lesson.id) !== "COMPLETED",
    );
    return [
      {
        phaseNumber: phase.number,
        phaseSlug: phase.slug,
        phaseTitle: phase.title,
        tagline: phase.tagline,
        totalLessons: counts.total,
        completedLessons: counts.completed,
        percent: percent(counts.completed, counts.total),
        status: deriveStatus(counts.completed, counts.total, counts.hasInProgress),
        nextLesson: next
          ? {
              lessonSlug: next.slug,
              phaseSlug: phase.slug,
              title: next.title,
              type: next.type,
              estimatedMinutes: next.estimatedMinutes,
              status: statusByLessonId.get(next.id) ?? null,
            }
          : null,
      },
    ];
  });

  const summary = summarizePath(path, phases, countsByPhaseId);
  const nextStep = steps.find((step) => step.nextLesson !== null);

  return {
    ...summary,
    steps,
    nextLesson: nextStep?.nextLesson ?? null,
  };
}

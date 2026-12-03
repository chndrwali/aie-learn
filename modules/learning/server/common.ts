import { TRPCError } from "@trpc/server";
import prisma from "@/lib/prisma";

/** Pesan NOT_FOUND sesuai tabel error di backend_flow.md. */
export function notFound(): TRPCError {
  return new TRPCError({
    code: "NOT_FOUND",
    message: "Materi tidak ditemukan.",
  });
}

/** Lesson harus ada dan aktif; dipakai semua mutation progress. */
export async function requireActiveLesson(lessonId: string) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: { id: true, isActive: true },
  });
  if (!lesson || !lesson.isActive) throw notFound();
  return lesson;
}

/**
 * Materi aktif berdasarkan slug fase dan slug materi, ringkas tanpa
 * contentMd. NOT_FOUND bila tidak ada atau nonaktif. Dipakai catatan dan
 * materi tersimpan, yang inputnya slug, bukan lessonId.
 */
export async function requireActiveLessonBySlug(
  phaseSlug: string,
  lessonSlug: string,
) {
  const lesson = await prisma.lesson.findFirst({
    where: {
      slug: lessonSlug,
      isActive: true,
      phase: { slug: phaseSlug, isActive: true },
    },
    select: {
      id: true,
      slug: true,
      number: true,
      sortOrder: true,
      title: true,
      type: true,
      languages: true,
      estimatedMinutes: true,
      phase: { select: { slug: true, title: true, number: true } },
    },
  });
  if (!lesson) throw notFound();
  return lesson;
}

/** Status progress user untuk sekumpulan materi, satu query (tanpa N+1). */
export async function getStatusByLessonId(
  userId: string,
  lessonIds: readonly string[],
) {
  if (lessonIds.length === 0) {
    return new Map<string, "IN_PROGRESS" | "COMPLETED">();
  }
  const rows = await prisma.lessonProgress.findMany({
    where: { userId, lessonId: { in: [...lessonIds] } },
    select: { lessonId: true, status: true },
  });
  return new Map(rows.map((r) => [r.lessonId, r.status]));
}

/** Fase aktif berdasarkan slug; null bila tidak ada/nonaktif. */
export async function findActivePhase(phaseSlug: string) {
  return prisma.phase.findFirst({
    where: { slug: phaseSlug, isActive: true },
    select: { id: true, number: true, slug: true, title: true, tagline: true },
  });
}

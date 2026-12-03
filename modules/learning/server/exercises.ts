import { TRPCError } from "@trpc/server";
import prisma from "@/lib/prisma";
import { parseExercises } from "@/modules/learning/lib/exercises";
import { notFound } from "./common";

/**
 * Checklist latihan per materi. Item diparse dari contentMd apa adanya
 * (lib/exercises.ts), centang tersimpan per user di ExerciseCheck.
 * userId selalu dari session, diteruskan router.
 */

async function requireLessonExercises(lessonId: string) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: { id: true, isActive: true, contentMd: true },
  });
  if (!lesson || !lesson.isActive) throw notFound();
  return parseExercises(lesson.contentMd);
}

/** exercises.listForLesson: item latihan materi beserta centang user. */
export async function listExercises(userId: string, lessonId: string) {
  const items = await requireLessonExercises(lessonId);
  const checks = await prisma.exerciseCheck.findMany({
    where: { userId, lessonId },
    select: { itemKey: true, checked: true },
  });
  const checkedByKey = new Map(checks.map((c) => [c.itemKey, c.checked]));
  const withState = items.map((item) => ({
    ...item,
    checked: checkedByKey.get(item.itemKey) ?? false,
  }));
  return {
    items: withState,
    checkedCount: withState.filter((item) => item.checked).length,
    total: withState.length,
  };
}

/**
 * exercises.setChecked: idempotent. itemKey harus memang ada di materi
 * itu. LearningActivity EXERCISE hanya ditulis saat beralih ke
 * tercentang, supaya klik berulang tidak menumpuk log. Melepas centang
 * tidak menghapus log.
 */
export async function setExerciseChecked(
  userId: string,
  lessonId: string,
  itemKey: string,
  checked: boolean,
) {
  const items = await requireLessonExercises(lessonId);
  if (!items.some((item) => item.itemKey === itemKey)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Latihan tidak ditemukan di materi ini.",
    });
  }

  await prisma.$transaction(async (tx) => {
    const existing = await tx.exerciseCheck.findUnique({
      where: { userId_lessonId_itemKey: { userId, lessonId, itemKey } },
      select: { checked: true },
    });
    await tx.exerciseCheck.upsert({
      where: { userId_lessonId_itemKey: { userId, lessonId, itemKey } },
      create: { userId, lessonId, itemKey, checked },
      update: { checked },
    });
    if (checked && existing?.checked !== true) {
      await tx.learningActivity.create({
        data: { userId, lessonId, type: "EXERCISE" },
      });
    }
  });

  return { itemKey, checked };
}

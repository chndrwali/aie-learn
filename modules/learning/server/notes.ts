import prisma from "@/lib/prisma";
import { excerptText } from "@/modules/learning/lib/search";
import { getStatusByLessonId, requireActiveLessonBySlug } from "./common";

/**
 * Catatan pribadi per materi (gelombang 1). Satu catatan per user per
 * materi, ditegakkan @@unique([userId, lessonId]) di schema. userId selalu
 * dari session, diteruskan router.
 */

const noteLessonSelect = {
  id: true,
  slug: true,
  number: true,
  sortOrder: true,
  title: true,
  type: true,
  languages: true,
  estimatedMinutes: true,
  phase: { select: { slug: true, title: true, number: true } },
} as const;

/** notes.list: semua catatan user, terbaru dulu. Isi penuh ikut dikirim agar pencarian catatan mencocokkan seluruh isi, bukan hanya cuplikan. */
export async function listNotes(userId: string) {
  const notes = await prisma.note.findMany({
    where: {
      userId,
      lesson: { isActive: true, phase: { isActive: true } },
    },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      body: true,
      updatedAt: true,
      lesson: { select: noteLessonSelect },
    },
  });
  const statusByLesson = await getStatusByLessonId(
    userId,
    notes.map((note) => note.lesson.id),
  );

  return notes.map((note) => ({
    id: note.id,
    lessonId: note.lesson.id,
    slug: note.lesson.slug,
    lessonSlug: note.lesson.slug,
    phaseSlug: note.lesson.phase.slug,
    phaseTitle: note.lesson.phase.title,
    phaseNumber: note.lesson.phase.number,
    number: note.lesson.number,
    sortOrder: note.lesson.sortOrder,
    title: note.lesson.title,
    type: note.lesson.type,
    languages: note.lesson.languages,
    estimatedMinutes: note.lesson.estimatedMinutes,
    status: statusByLesson.get(note.lesson.id) ?? null,
    body: note.body,
    excerpt: excerptText(note.body),
    updatedAt: note.updatedAt,
  }));
}

/**
 * notes.getForLesson: isi catatan untuk satu materi. Belum ada catatan
 * berarti body kosong dan updatedAt null, bukan error. Materi yang tidak
 * ada atau nonaktif tetap NOT_FOUND.
 */
export async function getNoteForLesson(
  userId: string,
  phaseSlug: string,
  lessonSlug: string,
) {
  const lesson = await requireActiveLessonBySlug(phaseSlug, lessonSlug);
  const note = await prisma.note.findUnique({
    where: { userId_lessonId: { userId, lessonId: lesson.id } },
    select: { body: true, updatedAt: true },
  });
  return { body: note?.body ?? "", updatedAt: note?.updatedAt ?? null };
}

/**
 * notes.upsert: simpan catatan (autosave). Body kosong atau hanya spasi
 * berarti catatan dihapus. Idempotent untuk klik dan autosave berulang.
 */
export async function upsertNote(
  userId: string,
  phaseSlug: string,
  lessonSlug: string,
  body: string,
) {
  const lesson = await requireActiveLessonBySlug(phaseSlug, lessonSlug);
  if (body.trim() === "") {
    await prisma.note.deleteMany({ where: { userId, lessonId: lesson.id } });
    return { body: "", updatedAt: null };
  }
  const note = await prisma.note.upsert({
    where: { userId_lessonId: { userId, lessonId: lesson.id } },
    create: { userId, lessonId: lesson.id, body },
    update: { body },
    select: { body: true, updatedAt: true },
  });
  return { body: note.body, updatedAt: note.updatedAt };
}

/** notes.delete: hapus catatan satu materi. Tidak ada catatan bukan error. */
export async function deleteNote(
  userId: string,
  phaseSlug: string,
  lessonSlug: string,
) {
  const lesson = await requireActiveLessonBySlug(phaseSlug, lessonSlug);
  const result = await prisma.note.deleteMany({
    where: { userId, lessonId: lesson.id },
  });
  return { deleted: result.count > 0 };
}

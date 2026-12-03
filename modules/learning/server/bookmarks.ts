import prisma from "@/lib/prisma";
import { getStatusByLessonId, requireActiveLessonBySlug } from "./common";

/**
 * Materi tersimpan (bookmark, gelombang 1). Satu baris per user per materi,
 * ditegakkan @@unique([userId, lessonId]) di schema. userId selalu dari
 * session, diteruskan router.
 */

const bookmarkLessonSelect = {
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

/** bookmarks.list: materi tersimpan user, yang terakhir disimpan dulu. */
export async function listBookmarks(userId: string) {
  const bookmarks = await prisma.bookmark.findMany({
    where: {
      userId,
      lesson: { isActive: true, phase: { isActive: true } },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      lesson: { select: bookmarkLessonSelect },
    },
  });
  const statusByLesson = await getStatusByLessonId(
    userId,
    bookmarks.map((bookmark) => bookmark.lesson.id),
  );

  return bookmarks.map((bookmark) => ({
    id: bookmark.id,
    lessonId: bookmark.lesson.id,
    slug: bookmark.lesson.slug,
    lessonSlug: bookmark.lesson.slug,
    phaseSlug: bookmark.lesson.phase.slug,
    phaseTitle: bookmark.lesson.phase.title,
    phaseNumber: bookmark.lesson.phase.number,
    number: bookmark.lesson.number,
    sortOrder: bookmark.lesson.sortOrder,
    title: bookmark.lesson.title,
    type: bookmark.lesson.type,
    languages: bookmark.lesson.languages,
    estimatedMinutes: bookmark.lesson.estimatedMinutes,
    status: statusByLesson.get(bookmark.lesson.id) ?? null,
    bookmarked: true as const,
    createdAt: bookmark.createdAt,
  }));
}

/** bookmarks.stateForLesson: apakah materi ini tersimpan untuk user. */
export async function getBookmarkState(
  userId: string,
  phaseSlug: string,
  lessonSlug: string,
) {
  const lesson = await requireActiveLessonBySlug(phaseSlug, lessonSlug);
  const bookmark = await prisma.bookmark.findUnique({
    where: { userId_lessonId: { userId, lessonId: lesson.id } },
    select: { id: true },
  });
  return { bookmarked: bookmark !== null };
}

/**
 * bookmarks.toggle: simpan bila belum, lepas bila sudah. Mengembalikan
 * keadaan akhir. Klik ganda bersamaan tidak membuat baris ganda: tabrakan
 * unique saat membuat dianggap sudah tersimpan.
 */
export async function toggleBookmark(
  userId: string,
  phaseSlug: string,
  lessonSlug: string,
) {
  const lesson = await requireActiveLessonBySlug(phaseSlug, lessonSlug);
  const existing = await prisma.bookmark.findUnique({
    where: { userId_lessonId: { userId, lessonId: lesson.id } },
    select: { id: true },
  });

  if (existing) {
    await prisma.bookmark.deleteMany({
      where: { userId, lessonId: lesson.id },
    });
    return { bookmarked: false };
  }

  try {
    await prisma.bookmark.create({
      data: { userId, lessonId: lesson.id },
      select: { id: true },
    });
  } catch (error) {
    const code = (error as { code?: unknown }).code;
    if (code !== "P2002") throw error;
  }
  return { bookmarked: true };
}

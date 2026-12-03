import prisma from "@/lib/prisma";

/**
 * Profil dan pengaturan (gelombang 2): ekspor data milik user sendiri.
 * userId selalu dari session, diteruskan router. Tidak ada data user lain
 * yang ikut, dan isi materi tidak ikut diekspor, hanya progres, catatan,
 * dan materi tersimpan milik user.
 */

/**
 * profile.exportData: seluruh data belajar user dalam satu objek yang
 * siap diunduh sebagai JSON dari client. Catatan ikut isi penuhnya karena
 * itu tulisan user sendiri. Materi yang sudah dinonaktifkan tetap ikut
 * supaya ekspor tidak menghilangkan riwayat user.
 */
export async function exportProfileData(userId: string) {
  const [user, totalLessons, progress, notes, bookmarks] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true, createdAt: true },
    }),
    prisma.lesson.count({
      where: { isActive: true, phase: { isActive: true } },
    }),
    prisma.lessonProgress.findMany({
      where: { userId },
      orderBy: { lastViewedAt: "desc" },
      select: {
        status: true,
        firstViewedAt: true,
        lastViewedAt: true,
        completedAt: true,
        lesson: {
          select: {
            slug: true,
            title: true,
            phase: { select: { number: true, slug: true, title: true } },
          },
        },
      },
    }),
    prisma.note.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      select: {
        body: true,
        updatedAt: true,
        lesson: {
          select: {
            slug: true,
            title: true,
            phase: { select: { number: true, slug: true, title: true } },
          },
        },
      },
    }),
    prisma.bookmark.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: {
        createdAt: true,
        lesson: {
          select: {
            slug: true,
            title: true,
            phase: { select: { number: true, slug: true, title: true } },
          },
        },
      },
    }),
  ]);

  const completed = progress.filter(
    (row) => row.status === "COMPLETED",
  ).length;

  return {
    exportedAt: new Date(),
    user: {
      name: user?.name ?? null,
      email: user?.email ?? null,
      createdAt: user?.createdAt ?? null,
    },
    progress: {
      totalLessons,
      completedLessons: completed,
      percent:
        totalLessons === 0 ? 0 : Math.round((completed / totalLessons) * 100),
      items: progress.map((row) => ({
        phaseNumber: row.lesson.phase.number,
        phaseSlug: row.lesson.phase.slug,
        phaseTitle: row.lesson.phase.title,
        lessonSlug: row.lesson.slug,
        lessonTitle: row.lesson.title,
        status: row.status,
        firstViewedAt: row.firstViewedAt,
        lastViewedAt: row.lastViewedAt,
        completedAt: row.completedAt,
      })),
    },
    notes: notes.map((note) => ({
      phaseNumber: note.lesson.phase.number,
      phaseSlug: note.lesson.phase.slug,
      phaseTitle: note.lesson.phase.title,
      lessonSlug: note.lesson.slug,
      lessonTitle: note.lesson.title,
      body: note.body,
      updatedAt: note.updatedAt,
    })),
    bookmarks: bookmarks.map((bookmark) => ({
      phaseNumber: bookmark.lesson.phase.number,
      phaseSlug: bookmark.lesson.phase.slug,
      phaseTitle: bookmark.lesson.phase.title,
      lessonSlug: bookmark.lesson.slug,
      lessonTitle: bookmark.lesson.title,
      createdAt: bookmark.createdAt,
    })),
  };
}

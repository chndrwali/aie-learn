import { TRPCError } from "@trpc/server";
import prisma from "@/lib/prisma";
import {
  clampPage,
  isSelfTarget,
  phaseCompletionPercent,
  summarizeSyncReport,
} from "@/modules/admin/lib/admin-stats";

/**
 * Data admin. Semua fungsi di sini hanya dipanggil dari adminProcedure.
 * Tidak ada password, token, atau session yang pernah dikembalikan.
 */

export async function getAdminSummary() {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [
    totalUsers,
    activityUsers,
    viewedUsers,
    completedTotal,
    activeLessons,
    activePhases,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.learningActivity.findMany({
      where: { createdAt: { gte: since } },
      select: { userId: true },
      distinct: ["userId"],
    }),
    prisma.lessonProgress.findMany({
      where: { lastViewedAt: { gte: since } },
      select: { userId: true },
      distinct: ["userId"],
    }),
    prisma.lessonProgress.count({ where: { status: "COMPLETED" } }),
    prisma.lesson.count({ where: { isActive: true, phase: { isActive: true } } }),
    prisma.phase.count({ where: { isActive: true } }),
  ]);

  const activeUserIds = new Set([
    ...activityUsers.map((row) => row.userId),
    ...viewedUsers.map((row) => row.userId),
  ]);

  return {
    totalUsers,
    activeUsers7d: activeUserIds.size,
    completedTotal,
    activeLessons,
    activePhases,
  };
}

export async function getSyncStatus() {
  const sync = await prisma.contentSync.findFirst({
    orderBy: { createdAt: "desc" },
    select: {
      createdAt: true,
      sha: true,
      ref: true,
      phases: true,
      lessonsActive: true,
      lessonsSkipped: true,
      report: true,
    },
  });
  if (!sync) return null;
  return {
    syncedAt: sync.createdAt,
    shaShort: sync.sha.slice(0, 7),
    ref: sync.ref,
    phases: sync.phases,
    lessonsActive: sync.lessonsActive,
    lessonsSkipped: sync.lessonsSkipped,
    report: summarizeSyncReport(sync.report),
  };
}

export async function listAdminUsers(input: {
  search: string;
  page: number;
  pageSize: number;
}) {
  const search = input.search.trim();
  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { email: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : {};
  const total = await prisma.user.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / input.pageSize));
  const page = clampPage(input.page, totalPages);

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * input.pageSize,
    take: input.pageSize,
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      role: true,
      banned: true,
    },
  });

  const completed = await prisma.lessonProgress.groupBy({
    by: ["userId"],
    where: {
      userId: { in: users.map((user) => user.id) },
      status: "COMPLETED",
    },
    _count: { _all: true },
  });
  const completedByUser = new Map(
    completed.map((row) => [row.userId, row._count._all]),
  );

  return {
    page,
    totalPages,
    total,
    users: users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      role: user.role === "admin" ? ("admin" as const) : ("user" as const),
      banned: user.banned === true,
      completedCount: completedByUser.get(user.id) ?? 0,
    })),
  };
}

function assertManageable(actorId: string, targetId: string) {
  if (isSelfTarget(actorId, targetId)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Kamu tidak bisa mengubah peran atau memblokir akunmu sendiri.",
    });
  }
}

async function requireUser(targetId: string) {
  const user = await prisma.user.findUnique({
    where: { id: targetId },
    select: { id: true },
  });
  if (!user) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Pengguna tidak ditemukan.",
    });
  }
}

export async function setUserRole(
  actorId: string,
  targetId: string,
  role: "user" | "admin",
) {
  assertManageable(actorId, targetId);
  await requireUser(targetId);
  const updated = await prisma.user.update({
    where: { id: targetId },
    data: { role },
    select: { id: true, role: true },
  });
  return {
    id: updated.id,
    role: updated.role === "admin" ? ("admin" as const) : ("user" as const),
  };
}

export async function setUserBanned(
  actorId: string,
  targetId: string,
  banned: boolean,
) {
  assertManageable(actorId, targetId);
  await requireUser(targetId);
  const updated = await prisma.user.update({
    where: { id: targetId },
    data: banned
      ? { banned: true }
      : { banned: false, banReason: null, banExpires: null },
    select: { id: true, banned: true },
  });
  return { id: updated.id, banned: updated.banned === true };
}

export async function listAdminPhases() {
  const phases = await prisma.phase.findMany({
    where: { isActive: true },
    orderBy: { number: "asc" },
    select: {
      id: true,
      number: true,
      title: true,
      lessons: {
        where: { isActive: true },
        select: { id: true },
      },
    },
  });

  const lessonPhase = new Map<string, string>();
  for (const phase of phases) {
    for (const lesson of phase.lessons) lessonPhase.set(lesson.id, phase.id);
  }

  const progress = await prisma.lessonProgress.findMany({
    where: { lessonId: { in: [...lessonPhase.keys()] } },
    select: { userId: true, lessonId: true, status: true },
  });

  const startersByPhase = new Map<string, Set<string>>();
  const completedByPhase = new Map<string, number>();
  for (const row of progress) {
    const phaseId = lessonPhase.get(row.lessonId);
    if (!phaseId) continue;
    const starters = startersByPhase.get(phaseId) ?? new Set<string>();
    starters.add(row.userId);
    startersByPhase.set(phaseId, starters);
    if (row.status === "COMPLETED") {
      completedByPhase.set(phaseId, (completedByPhase.get(phaseId) ?? 0) + 1);
    }
  }

  return phases.map((phase) => {
    const lessonCount = phase.lessons.length;
    const starters = startersByPhase.get(phase.id)?.size ?? 0;
    const completedTotal = completedByPhase.get(phase.id) ?? 0;
    return {
      id: phase.id,
      number: phase.number,
      title: phase.title,
      lessonCount,
      starters,
      completedTotal,
      completionPercent: phaseCompletionPercent({
        completedTotal,
        starters,
        lessonCount,
      }),
    };
  });
}

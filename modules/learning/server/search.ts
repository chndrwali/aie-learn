import prisma from "@/lib/prisma";
import {
  makeSearchSnippet,
  normalizeSearchQuery,
  rankLessonSearchHits,
  searchMatchKind,
  type SearchMatchKind,
} from "@/modules/learning/lib/search";
import { derivePhaseStatus } from "@/modules/learning/lib/progress";
import { getStatusByLessonId } from "./common";

/**
 * search.query (design.md 7.10, Cmd+K). Semua hasil dari data asli user
 * yang login: userId selalu dari session, diteruskan router.
 *
 * Query terisi: materi yang judul atau isinya mengandung query
 * (case-insensitive), maks 20, judul yang cocok didahulukan lalu sortOrder.
 * Isi materi tidak dikembalikan penuh, hanya snippet pendek. Fase yang
 * judul atau tagline-nya cocok, maks 5.
 *
 * Query kosong (state awal Cmd+K): materi terakhir dibuka (maks 5) dan fase
 * yang sedang berjalan (maks 5). Belum ada riwayat berarti array kosong.
 */

const LESSON_LIMIT = 20;
const PHASE_LIMIT = 5;
const RECENT_LIMIT = 5;

const lessonSummarySelect = {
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

type LessonSummary = {
  id: string;
  slug: string;
  number: number;
  sortOrder: number;
  title: string;
  type: "LEARN" | "BUILD" | null;
  languages: string[];
  estimatedMinutes: number | null;
  phase: { slug: string; title: string; number: number };
};

type PhaseSummary = {
  id: string;
  number: number;
  slug: string;
  title: string;
  tagline: string | null;
};

function toLessonHit(
  lesson: LessonSummary,
  status: "IN_PROGRESS" | "COMPLETED" | null,
  snippet: string | null,
  matchKind: SearchMatchKind | null,
  lastViewedAt: Date | null,
) {
  return {
    id: lesson.id,
    slug: lesson.slug,
    lessonSlug: lesson.slug,
    phaseSlug: lesson.phase.slug,
    phaseTitle: lesson.phase.title,
    phaseNumber: lesson.phase.number,
    number: lesson.number,
    sortOrder: lesson.sortOrder,
    title: lesson.title,
    type: lesson.type,
    languages: lesson.languages,
    estimatedMinutes: lesson.estimatedMinutes,
    status,
    snippet,
    matchKind,
    lastViewedAt,
  };
}

function toPhaseHit(
  phase: PhaseSummary,
  lessonCount: number,
  completedCount: number,
) {
  return {
    id: phase.id,
    number: phase.number,
    slug: phase.slug,
    title: phase.title,
    tagline: phase.tagline,
    lessonCount,
    completedCount,
    percent:
      lessonCount === 0
        ? 0
        : Math.round((completedCount / lessonCount) * 100),
    status: derivePhaseStatus(completedCount, lessonCount),
  };
}

/** Total materi dan yang selesai per fase, dua query agregat (tanpa N+1). */
async function getPhaseCounts(userId: string, phaseIds: readonly string[]) {
  if (phaseIds.length === 0) {
    return {
      totalByPhase: new Map<string, number>(),
      doneByPhase: new Map<string, number>(),
    };
  }
  const [totals, done] = await Promise.all([
    prisma.lesson.groupBy({
      by: ["phaseId"],
      where: {
        phaseId: { in: [...phaseIds] },
        isActive: true,
        phase: { isActive: true },
      },
      _count: { _all: true },
    }),
    prisma.lessonProgress.findMany({
      where: {
        userId,
        status: "COMPLETED",
        lesson: { phaseId: { in: [...phaseIds] }, isActive: true },
      },
      select: { lesson: { select: { phaseId: true } } },
    }),
  ]);
  const doneByPhase = new Map<string, number>();
  for (const row of done) {
    const phaseId = row.lesson.phaseId;
    doneByPhase.set(phaseId, (doneByPhase.get(phaseId) ?? 0) + 1);
  }
  return {
    totalByPhase: new Map(totals.map((t) => [t.phaseId, t._count._all])),
    doneByPhase,
  };
}

async function searchInitial(userId: string) {
  const [recent, progress, phases, totals] = await Promise.all([
    prisma.lessonProgress.findMany({
      where: {
        userId,
        lesson: { isActive: true, phase: { isActive: true } },
      },
      orderBy: { lastViewedAt: "desc" },
      take: RECENT_LIMIT,
      select: {
        status: true,
        lastViewedAt: true,
        lesson: { select: lessonSummarySelect },
      },
    }),
    prisma.lessonProgress.findMany({
      where: {
        userId,
        lesson: { isActive: true, phase: { isActive: true } },
      },
      select: {
        status: true,
        lastViewedAt: true,
        lesson: { select: { phaseId: true } },
      },
    }),
    prisma.phase.findMany({
      where: { isActive: true },
      orderBy: { number: "asc" },
      select: { id: true, number: true, slug: true, title: true, tagline: true },
    }),
    prisma.lesson.groupBy({
      by: ["phaseId"],
      where: { isActive: true, phase: { isActive: true } },
      _count: { _all: true },
    }),
  ]);

  const totalByPhase = new Map(totals.map((t) => [t.phaseId, t._count._all]));
  const perPhase = new Map<
    string,
    { completed: number; hasInProgress: boolean; latest: Date }
  >();
  for (const row of progress) {
    const phaseId = row.lesson.phaseId;
    const agg = perPhase.get(phaseId) ?? {
      completed: 0,
      hasInProgress: false,
      latest: row.lastViewedAt,
    };
    if (row.status === "COMPLETED") agg.completed += 1;
    if (row.status === "IN_PROGRESS") agg.hasInProgress = true;
    if (row.lastViewedAt > agg.latest) agg.latest = row.lastViewedAt;
    perPhase.set(phaseId, agg);
  }

  // Fase berjalan: ada materi sedang dipelajari, atau sebagian selesai.
  const runningPhases = phases
    .filter((phase) => {
      const agg = perPhase.get(phase.id);
      if (!agg) return false;
      const total = totalByPhase.get(phase.id) ?? 0;
      return agg.hasInProgress || (agg.completed > 0 && agg.completed < total);
    })
    .sort(
      (a, b) =>
        perPhase.get(b.id)!.latest.getTime() -
        perPhase.get(a.id)!.latest.getTime(),
    )
    .slice(0, PHASE_LIMIT)
    .map((phase) =>
      toPhaseHit(
        phase,
        totalByPhase.get(phase.id) ?? 0,
        perPhase.get(phase.id)?.completed ?? 0,
      ),
    );

  return {
    query: "",
    isInitial: true,
    lessons: recent.map((row) =>
      toLessonHit(row.lesson, row.status, null, null, row.lastViewedAt),
    ),
    phases: runningPhases,
  };
}

export async function searchLearning(userId: string, rawQuery: string) {
  const query = normalizeSearchQuery(rawQuery);
  if (!query) return searchInitial(userId);

  const activeLesson = { isActive: true, phase: { isActive: true } } as const;
  const [titleMatches, contentMatches, phaseMatches] = await Promise.all([
    prisma.lesson.findMany({
      where: {
        ...activeLesson,
        title: { contains: query, mode: "insensitive" },
      },
      orderBy: { sortOrder: "asc" },
      take: LESSON_LIMIT,
      select: lessonSummarySelect,
    }),
    prisma.lesson.findMany({
      where: {
        ...activeLesson,
        contentMd: { contains: query, mode: "insensitive" },
      },
      orderBy: { sortOrder: "asc" },
      take: LESSON_LIMIT,
      select: { ...lessonSummarySelect, contentMd: true },
    }),
    prisma.phase.findMany({
      where: {
        isActive: true,
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { tagline: { contains: query, mode: "insensitive" } },
        ],
      },
      orderBy: { number: "asc" },
      take: PHASE_LIMIT,
      select: { id: true, number: true, slug: true, title: true, tagline: true },
    }),
  ]);

  // Gabung dua jalur query supaya materi yang cocok di judul tidak
  // tenggelam oleh materi yang hanya cocok di isi. Snippet hanya dari isi.
  type Merged = {
    lesson: LessonSummary;
    title: string;
    sortOrder: number;
    snippet: string | null;
    contentMatched: boolean;
  };
  const merged = new Map<string, Merged>();
  for (const lesson of titleMatches) {
    merged.set(lesson.id, {
      lesson,
      title: lesson.title,
      sortOrder: lesson.sortOrder,
      snippet: null,
      contentMatched: false,
    });
  }
  for (const { contentMd, ...lesson } of contentMatches) {
    const snippet = makeSearchSnippet(contentMd, query);
    const existing = merged.get(lesson.id);
    if (existing) {
      existing.snippet = snippet;
      existing.contentMatched = true;
    } else {
      merged.set(lesson.id, {
        lesson,
        title: lesson.title,
        sortOrder: lesson.sortOrder,
        snippet,
        contentMatched: true,
      });
    }
  }

  const ranked = rankLessonSearchHits([...merged.values()], query, LESSON_LIMIT);
  const [statusByLesson, phaseCounts] = await Promise.all([
    getStatusByLessonId(
      userId,
      ranked.map((hit) => hit.lesson.id),
    ),
    getPhaseCounts(
      userId,
      phaseMatches.map((phase) => phase.id),
    ),
  ]);

  return {
    query,
    isInitial: false,
    lessons: ranked.map((hit) =>
      toLessonHit(
        hit.lesson,
        statusByLesson.get(hit.lesson.id) ?? null,
        hit.snippet,
        searchMatchKind(hit.lesson.title, hit.contentMatched, query),
        null,
      ),
    ),
    phases: phaseMatches.map((phase) =>
      toPhaseHit(
        phase,
        phaseCounts.totalByPhase.get(phase.id) ?? 0,
        phaseCounts.doneByPhase.get(phase.id) ?? 0,
      ),
    ),
  };
}

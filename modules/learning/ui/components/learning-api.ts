"use client";

import { useTRPC } from "@/trpc/client";
import type {
  UseMutationOptions,
  UseQueryOptions,
} from "@tanstack/react-query";
import type { LessonStatus } from "./progress-mark";

/**
 * Akses tRPC untuk prosedur pencarian, catatan, dan materi tersimpan.
 *
 * Router-nya dibangun terpisah dari UI ini, jadi bentuk hasilnya
 * dinormalisasi defensif di sini: field yang hilang atau berganti nama
 * tidak membuat halaman runtuh, cukup tidak ditampilkan. Nama prosedur
 * dan input mengikuti kontrak yang disepakati:
 * search.query({ q }), notes.list(), notes.getForLesson(...),
 * notes.upsert(...), notes.delete(...), bookmarks.list(),
 * bookmarks.toggle(...), bookmarks.stateForLesson(...),
 * activity.summary(), exercises.listForLesson({ lessonId }),
 * exercises.setChecked({ lessonId, itemKey, checked }).
 */

type QueryProcedure<Input, Output> = {
  queryOptions: (
    input: Input,
    opts?: { enabled?: boolean; staleTime?: number },
  ) => UseQueryOptions<Output, Error>;
};

type QueryProcedureNoInput<Output> = {
  queryOptions: (opts?: {
    enabled?: boolean;
    staleTime?: number;
  }) => UseQueryOptions<Output, Error>;
};

type MutationProcedure<Input, Output> = {
  mutationOptions: (
    opts?: UseMutationOptions<Output, Error, Input>,
  ) => UseMutationOptions<Output, Error, Input>;
};

export type LessonRef = { phaseSlug: string; lessonSlug: string };

export type LearningApi = {
  search: { query: QueryProcedure<{ q: string }, unknown> };
  notes: {
    list: QueryProcedureNoInput<unknown>;
    getForLesson: QueryProcedure<LessonRef, unknown>;
    upsert: MutationProcedure<LessonRef & { body: string }, unknown>;
    delete: MutationProcedure<LessonRef, unknown>;
  };
  bookmarks: {
    list: QueryProcedureNoInput<unknown>;
    toggle: MutationProcedure<LessonRef, unknown>;
    stateForLesson: QueryProcedure<LessonRef, unknown>;
  };
  activity: {
    summary: QueryProcedureNoInput<unknown>;
  };
  exercises: {
    listForLesson: QueryProcedure<{ lessonId: string }, unknown>;
    setChecked: MutationProcedure<
      { lessonId: string; itemKey: string; checked: boolean },
      unknown
    >;
  };
};

export function useLearningApi(): LearningApi {
  const trpc = useTRPC();
  return trpc as unknown as LearningApi;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  const record = asRecord(value);
  if (!record) return [];
  for (const key of ["items", "results", "data", "notes", "bookmarks"]) {
    if (Array.isArray(record[key])) return record[key] as unknown[];
  }
  return [];
}

function str(record: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.length > 0) return value;
  }
  return "";
}

function nestedStr(
  record: Record<string, unknown>,
  parent: string,
  ...keys: string[]
): string {
  const child = asRecord(record[parent]);
  return child ? str(child, ...keys) : "";
}

export function parseStatus(value: unknown): LessonStatus {
  return value === "COMPLETED" || value === "IN_PROGRESS" ? value : null;
}

export function parseLessonType(
  value: unknown,
): "LEARN" | "BUILD" | null {
  return value === "LEARN" || value === "BUILD" ? value : null;
}

function parseDate(value: unknown): Date | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

export type SearchLesson = {
  phaseSlug: string;
  lessonSlug: string;
  title: string;
  phaseTitle: string;
  type: "LEARN" | "BUILD" | null;
  status: LessonStatus;
  snippet: string;
};

export type SearchPhase = {
  slug: string;
  title: string;
  number: number | null;
};

export function parseSearchResult(value: unknown): {
  lessons: SearchLesson[];
  phases: SearchPhase[];
} {
  const record = asRecord(value);
  const rawLessons = record
    ? asArray(record.lessons ?? record.materi ?? record.results)
    : asArray(value);
  const rawPhases = record ? asArray(record.phases ?? record.fase) : [];

  const lessons: SearchLesson[] = [];
  for (const item of rawLessons) {
    const row = asRecord(item);
    if (!row) continue;
    const phaseSlug =
      str(row, "phaseSlug") || nestedStr(row, "phase", "slug");
    const lessonSlug = str(row, "lessonSlug", "slug");
    const title = str(row, "title", "lessonTitle");
    if (!phaseSlug || !lessonSlug || !title) continue;
    lessons.push({
      phaseSlug,
      lessonSlug,
      title,
      phaseTitle:
        str(row, "phaseTitle") || nestedStr(row, "phase", "title"),
      type: parseLessonType(row.type),
      status: parseStatus(row.status),
      snippet: str(row, "snippet", "excerpt"),
    });
  }

  const phases: SearchPhase[] = [];
  for (const item of rawPhases) {
    const row = asRecord(item);
    if (!row) continue;
    const slug = str(row, "slug", "phaseSlug");
    const title = str(row, "title", "phaseTitle");
    if (!slug || !title) continue;
    phases.push({
      slug,
      title,
      number: typeof row.number === "number" ? row.number : null,
    });
  }

  return { lessons, phases };
}

export type NoteItem = {
  phaseSlug: string;
  lessonSlug: string;
  lessonTitle: string;
  phaseTitle: string;
  body: string;
  updatedAt: Date | null;
};

export function parseNotes(value: unknown): NoteItem[] {
  const notes: NoteItem[] = [];
  for (const item of asArray(value)) {
    const row = asRecord(item);
    if (!row) continue;
    const phaseSlug =
      str(row, "phaseSlug") || nestedStr(row, "phase", "slug");
    const lessonSlug =
      str(row, "lessonSlug") || nestedStr(row, "lesson", "slug");
    if (!phaseSlug || !lessonSlug) continue;
    notes.push({
      phaseSlug,
      lessonSlug,
      lessonTitle:
        str(row, "lessonTitle", "title") ||
        nestedStr(row, "lesson", "title") ||
        lessonSlug,
      phaseTitle:
        str(row, "phaseTitle") || nestedStr(row, "phase", "title"),
      body:
        typeof row.body === "string"
          ? row.body
          : typeof row.excerpt === "string"
            ? row.excerpt
            : "",
      updatedAt: parseDate(row.updatedAt ?? row.createdAt),
    });
  }
  return notes;
}

/** notes.getForLesson bisa mengembalikan catatan, { note }, atau null. */
export function parseNoteBody(value: unknown): string {
  const record = asRecord(value);
  if (!record) return "";
  if (typeof record.body === "string") return record.body;
  const note = asRecord(record.note);
  return note && typeof note.body === "string" ? note.body : "";
}

export type BookmarkItem = {
  phaseSlug: string;
  lessonSlug: string;
  lessonTitle: string;
  phaseTitle: string;
  type: "LEARN" | "BUILD" | null;
  status: LessonStatus;
};

export function parseBookmarks(value: unknown): BookmarkItem[] {
  const bookmarks: BookmarkItem[] = [];
  for (const item of asArray(value)) {
    const row = asRecord(item);
    if (!row) continue;
    const phaseSlug =
      str(row, "phaseSlug") || nestedStr(row, "phase", "slug");
    const lessonSlug =
      str(row, "lessonSlug", "slug") || nestedStr(row, "lesson", "slug");
    if (!phaseSlug || !lessonSlug) continue;
    bookmarks.push({
      phaseSlug,
      lessonSlug,
      lessonTitle:
        str(row, "lessonTitle", "title") ||
        nestedStr(row, "lesson", "title") ||
        lessonSlug,
      phaseTitle:
        str(row, "phaseTitle") || nestedStr(row, "phase", "title"),
      type: parseLessonType(row.type),
      status: parseStatus(row.status),
    });
  }
  return bookmarks;
}

/** bookmarks.toggle dan stateForLesson: { bookmarked } atau boolean. */
export function parseBookmarked(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  const record = asRecord(value);
  if (!record) return false;
  if (typeof record.bookmarked === "boolean") return record.bookmarked;
  if (typeof record.isBookmarked === "boolean") return record.isBookmarked;
  if (typeof record.saved === "boolean") return record.saved;
  return false;
}

export type ActivityDay = { day: string; count: number };

export type ActivitySummaryData = {
  hasActivity: boolean;
  activeToday: boolean;
  streak: number;
  totalActiveDays: number;
  heatmap: ActivityDay[];
  weekly: {
    activeDays: number;
    target: number;
    days: { day: string; active: boolean; isToday: boolean }[];
  };
};

function num(record: Record<string, unknown>, key: string): number {
  return typeof record[key] === "number" ? record[key] : 0;
}

/** activity.summary: ringkasan streak, heatmap, dan target mingguan. */
export function parseActivitySummary(
  value: unknown,
): ActivitySummaryData | null {
  const record = asRecord(value);
  if (!record) return null;
  const heatmap: ActivityDay[] = [];
  for (const item of asArray(record.heatmap)) {
    const row = asRecord(item);
    if (!row || typeof row.day !== "string") continue;
    heatmap.push({ day: row.day, count: num(row, "count") });
  }
  const weekly = asRecord(record.weekly);
  const weeklyDays: ActivitySummaryData["weekly"]["days"] = [];
  for (const item of asArray(weekly?.days)) {
    const row = asRecord(item);
    if (!row || typeof row.day !== "string") continue;
    weeklyDays.push({
      day: row.day,
      active: row.active === true,
      isToday: row.isToday === true,
    });
  }
  return {
    hasActivity: record.hasActivity === true,
    activeToday: record.activeToday === true,
    streak: num(record, "streak"),
    totalActiveDays: num(record, "totalActiveDays"),
    heatmap,
    weekly: {
      activeDays: weekly ? num(weekly, "activeDays") : 0,
      target: weekly ? num(weekly, "target") : 5,
      days: weeklyDays,
    },
  };
}

export type ExerciseItemData = {
  itemKey: string;
  text: string;
  checked: boolean;
};

/** exercises.listForLesson: { items, checkedCount, total }. */
export function parseExercises(value: unknown): {
  items: ExerciseItemData[];
  checkedCount: number;
  total: number;
} {
  const record = asRecord(value);
  const items: ExerciseItemData[] = [];
  for (const item of asArray(record?.items ?? value)) {
    const row = asRecord(item);
    if (!row) continue;
    const itemKey = str(row, "itemKey");
    const text = str(row, "text");
    if (!itemKey || !text) continue;
    items.push({ itemKey, text, checked: row.checked === true });
  }
  return {
    items,
    checkedCount: items.filter((item) => item.checked).length,
    total: items.length,
  };
}

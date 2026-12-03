"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { noteMatchesQuery } from "@/modules/learning/lib/note-search";
import { formatLastViewed } from "@/modules/learning/lib/relative-time";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { parseBookmarks, parseNotes, useLearningApi } from "./learning-api";
import { ProgressMark } from "./progress-mark";

function ErrorState({ label, onRetry }: { label: string; onRetry: () => void }) {
  return (
    <div className="rounded-xl border p-6">
      <p className="font-sans text-sm">{label} gagal dimuat. Coba lagi.</p>
      <Button
        type="button"
        variant="outline"
        className="mt-3 h-10 cursor-pointer rounded-lg"
        onClick={onRetry}
      >
        Coba lagi
      </Button>
    </div>
  );
}

function RowsSkeleton() {
  return (
    <div className="space-y-2" aria-label="Memuat">
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="h-16 w-full rounded-xl" />
      ))}
    </div>
  );
}

/**
 * Halaman Catatan (design.md gelombang 1): tab Catatan saya dan Materi
 * tersimpan. Pencarian catatan berjalan di client dari data yang sudah
 * dimuat.
 */
export function NotesLibrary() {
  const api = useLearningApi();
  const [query, setQuery] = useState("");

  const notesQuery = useQuery(api.notes.list.queryOptions());
  const bookmarksQuery = useQuery(api.bookmarks.list.queryOptions());

  const notes = useMemo(() => parseNotes(notesQuery.data), [notesQuery.data]);
  const bookmarks = useMemo(
    () => parseBookmarks(bookmarksQuery.data),
    [bookmarksQuery.data],
  );

  const visibleNotes = useMemo(
    () => notes.filter((note) => noteMatchesQuery(note, query)),
    [notes, query],
  );

  return (
    <Tabs defaultValue="catatan" className="mt-6">
      <TabsList className="h-11 rounded-lg bg-muted p-1">
        <TabsTrigger
          value="catatan"
          className="h-9 cursor-pointer rounded-md px-4 font-sans text-sm"
        >
          Catatan saya
        </TabsTrigger>
        <TabsTrigger
          value="tersimpan"
          className="h-9 cursor-pointer rounded-md px-4 font-sans text-sm"
        >
          Materi tersimpan
        </TabsTrigger>
      </TabsList>

      <TabsContent value="catatan" className="mt-6">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <label htmlFor="cari-catatan" className="sr-only">
            Cari catatan
          </label>
          <Input
            id="cari-catatan"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari catatan"
            className="h-11 rounded-lg border-input bg-card pr-3 pl-9 font-sans text-base shadow-none sm:h-10 sm:text-sm"
          />
        </div>

        <div className="mt-6">
          {notesQuery.isPending ? (
            <RowsSkeleton />
          ) : notesQuery.isError ? (
            <ErrorState
              label="Catatan"
              onRetry={() => void notesQuery.refetch()}
            />
          ) : notes.length === 0 ? (
            <div className="rounded-xl border p-6">
              <p className="font-sans text-sm">
                Belum ada catatan. Tulis catatan dari halaman materi.
              </p>
              <Button asChild className="mt-4 h-10 cursor-pointer rounded-lg">
                <Link href="/curriculum">Lihat kurikulum</Link>
              </Button>
            </div>
          ) : visibleNotes.length === 0 ? (
            <p className="font-sans text-sm text-muted-foreground">
              Tidak ada catatan yang cocok dengan kata kunci itu. Coba kata
              lain.
            </p>
          ) : (
            <ul className="divide-y border-y">
              {visibleNotes.map((note) => (
                <li key={`${note.phaseSlug}-${note.lessonSlug}`}>
                  <Link
                    href={`/learn/${note.phaseSlug}/${note.lessonSlug}`}
                    className="block min-h-14 px-3 py-4 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="font-sans text-sm font-medium">
                        {note.lessonTitle}
                      </span>
                      {note.phaseTitle ? (
                        <span className="font-sans text-[13px] text-muted-foreground">
                          {note.phaseTitle}
                        </span>
                      ) : null}
                      {note.updatedAt ? (
                        <span className="font-sans text-[13px] tabular-nums text-muted-foreground">
                          {formatLastViewed(note.updatedAt, new Date())}
                        </span>
                      ) : null}
                    </span>
                    {note.body ? (
                      <span className="mt-1 line-clamp-2 block font-sans text-sm text-muted-foreground">
                        {note.body}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </TabsContent>

      <TabsContent value="tersimpan" className="mt-6">
        {bookmarksQuery.isPending ? (
          <RowsSkeleton />
        ) : bookmarksQuery.isError ? (
          <ErrorState
            label="Materi tersimpan"
            onRetry={() => void bookmarksQuery.refetch()}
          />
        ) : bookmarks.length === 0 ? (
          <div className="rounded-xl border p-6">
            <p className="font-sans text-sm">
              Belum ada materi tersimpan. Simpan materi dari halaman materi.
            </p>
            <Button asChild className="mt-4 h-10 cursor-pointer rounded-lg">
              <Link href="/curriculum">Lihat kurikulum</Link>
            </Button>
          </div>
        ) : (
          <ul className="divide-y border-y">
            {bookmarks.map((bookmark) => (
              <li key={`${bookmark.phaseSlug}-${bookmark.lessonSlug}`}>
                <Link
                  href={`/learn/${bookmark.phaseSlug}/${bookmark.lessonSlug}`}
                  className="flex min-h-14 items-center gap-3 px-3 py-3 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <ProgressMark status={bookmark.status} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-sans text-sm font-medium">
                      {bookmark.lessonTitle}
                    </span>
                    {bookmark.phaseTitle ? (
                      <span className="block truncate font-sans text-[13px] text-muted-foreground">
                        {bookmark.phaseTitle}
                      </span>
                    ) : null}
                  </span>
                  {bookmark.type ? (
                    <Badge
                      variant="outline"
                      className={`rounded-md ${
                        bookmark.type === "BUILD"
                          ? "border-primary text-accent-foreground"
                          : ""
                      }`}
                    >
                      {bookmark.type === "BUILD" ? "Praktik" : "Konsep"}
                    </Badge>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </TabsContent>
    </Tabs>
  );
}

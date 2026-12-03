"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, LayoutDashboard, NotebookPen, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  parseSearchResult,
  useLearningApi,
  type SearchLesson,
  type SearchPhase,
} from "./learning-api";
import { ProgressMark } from "./progress-mark";

type PageItem = { title: string; href: string; icon: typeof Search };

const PAGES: PageItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Kurikulum", href: "/curriculum", icon: BookOpen },
  { title: "Catatan", href: "/notes", icon: NotebookPen },
];

type ResultItem =
  | { kind: "lesson"; lesson: SearchLesson }
  | { kind: "phase"; phase: SearchPhase }
  | { kind: "page"; page: PageItem };

function itemHref(item: ResultItem): string {
  if (item.kind === "lesson") {
    return `/learn/${item.lesson.phaseSlug}/${item.lesson.lessonSlug}`;
  }
  if (item.kind === "phase") return `/curriculum/${item.phase.slug}`;
  return item.page.href;
}

/**
 * Pencarian Cmd+K (design.md 7.10). Trigger "Cari materi" untuk topbar,
 * dialog berkelompok Materi, Fase, Halaman. Navigasi panah, Enter, Esc;
 * fokus kembali ke trigger setelah dialog ditutup. Di mobile dialog
 * memenuhi layar dengan tombol tutup yang jelas.
 */
export function SearchCommand() {
  const api = useLearningApi();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 200);
    return () => window.clearTimeout(timer);
  }, [query]);

  const search = useQuery(
    api.search.query.queryOptions(
      { q: debounced },
      { enabled: open, staleTime: 30_000 },
    ),
  );
  const { lessons, phases } = useMemo(
    () => parseSearchResult(search.data),
    [search.data],
  );

  const pages = useMemo(() => {
    const needle = debounced.toLowerCase();
    if (!needle) return PAGES;
    return PAGES.filter((page) => page.title.toLowerCase().includes(needle));
  }, [debounced]);

  const items = useMemo<ResultItem[]>(
    () => [
      ...lessons.map((lesson) => ({ kind: "lesson" as const, lesson })),
      ...phases.map((phase) => ({ kind: "phase" as const, phase })),
      ...pages.map((page) => ({ kind: "page" as const, page })),
    ],
    [lessons, phases, pages],
  );

  const active = items[Math.min(activeIndex, Math.max(items.length - 1, 0))];

  function close() {
    setOpen(false);
    setQuery("");
    setDebounced("");
    setActiveIndex(0);
  }

  function choose(item: ResultItem) {
    close();
    router.push(itemHref(item));
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (items.length === 0) return;
      const delta = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex(
        (index) => (index + delta + items.length) % items.length,
      );
    } else if (event.key === "Enter" && active) {
      event.preventDefault();
      choose(active);
    }
  }

  const showEmpty =
    debounced.length > 0 &&
    !search.isPending &&
    !search.isError &&
    lessons.length === 0 &&
    phases.length === 0 &&
    pages.length === 0;

  const renderItem = (item: ResultItem, index: number) => {
    const isActive = index === activeIndex;
    const id = `${listId}-option-${index}`;
    const rowClass = `flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left font-sans text-sm ${
      isActive ? "bg-accent text-accent-foreground" : "hover:bg-muted"
    }`;

    if (item.kind === "lesson") {
      const { lesson } = item;
      return (
        <li key={`lesson-${lesson.phaseSlug}-${lesson.lessonSlug}`}>
          <button
            type="button"
            id={id}
            role="option"
            aria-selected={isActive}
            className={rowClass}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => choose(item)}
          >
            <ProgressMark status={lesson.status} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">
                {lesson.title}
              </span>
              {lesson.phaseTitle ? (
                <span className="block truncate text-[13px] text-muted-foreground">
                  {lesson.phaseTitle}
                </span>
              ) : null}
              {lesson.snippet ? (
                <span className="mt-0.5 line-clamp-2 block text-[13px] text-muted-foreground">
                  {lesson.snippet}
                </span>
              ) : null}
            </span>
            {lesson.type ? (
              <Badge
                variant="outline"
                className={`rounded-md ${
                  lesson.type === "BUILD"
                    ? "border-primary text-accent-foreground"
                    : ""
                }`}
              >
                {lesson.type === "BUILD" ? "Praktik" : "Konsep"}
              </Badge>
            ) : null}
          </button>
        </li>
      );
    }

    if (item.kind === "phase") {
      const { phase } = item;
      return (
        <li key={`phase-${phase.slug}`}>
          <button
            type="button"
            id={id}
            role="option"
            aria-selected={isActive}
            className={rowClass}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => choose(item)}
          >
            {phase.number != null ? (
              <span className="shrink-0 text-[13px] tabular-nums text-muted-foreground">
                {String(phase.number).padStart(2, "0")}
              </span>
            ) : null}
            <span className="min-w-0 flex-1 truncate font-medium">
              {phase.title}
            </span>
          </button>
        </li>
      );
    }

    const Icon = item.page.icon;
    return (
      <li key={`page-${item.page.href}`}>
        <button
          type="button"
          id={id}
          role="option"
          aria-selected={isActive}
          className={rowClass}
          onMouseEnter={() => setActiveIndex(index)}
          onClick={() => choose(item)}
        >
          <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className="min-w-0 flex-1 truncate font-medium">
            {item.page.title}
          </span>
        </button>
      </li>
    );
  };

  const group = (label: string, groupItems: ResultItem[], offset: number) =>
    groupItems.length > 0 ? (
      <div key={label}>
        <p className="px-3 pt-4 pb-1 font-sans text-[13px] font-medium text-muted-foreground">
          {label}
        </p>
        <ul>
          {groupItems.map((item, index) => renderItem(item, offset + index))}
        </ul>
      </div>
    ) : null;

  return (
    <>
      <Button
        ref={triggerRef}
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-10 cursor-pointer justify-start gap-2 rounded-lg border-input px-3 font-sans text-sm font-normal text-muted-foreground sm:min-w-52"
        aria-haspopup="dialog"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="flex-1 text-left">Cari materi</span>
        <Kbd aria-label="Cmd K" className="hidden rounded-md sm:inline-flex">
          ⌘K
        </Kbd>
      </Button>

      <Dialog
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : close())}
      >
        <DialogContent
          showCloseButton={false}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            inputRef.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            // Trigger disembunyikan di mobile (pencarian dibuka dari
            // bottom nav): biarkan Radix mengembalikan fokus ke tombol
            // yang membuka dialog.
            if (triggerRef.current?.offsetParent) {
              event.preventDefault();
              triggerRef.current.focus();
            }
          }}
          className="top-0 left-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 bg-popover p-0 text-popover-foreground shadow-none sm:top-[10%] sm:left-1/2 sm:h-auto sm:max-h-[min(640px,80dvh)] sm:w-[calc(100%-2rem)] sm:max-w-[640px] sm:-translate-x-1/2 sm:translate-y-0 sm:rounded-2xl sm:border sm:shadow-[0_8px_24px_rgb(22_33_31/0.08),0_2px_6px_rgb(22_33_31/0.06)] dark:sm:shadow-[0_8px_24px_rgb(0_0_0/0.45)]"
        >
          <DialogTitle className="sr-only">Cari materi</DialogTitle>
          <DialogDescription className="sr-only">
            Cari judul atau isi materi, fase, dan halaman.
          </DialogDescription>
          <div className="flex items-center gap-2 border-b px-4">
            <Search
              className="size-5 shrink-0 text-muted-foreground"
              aria-hidden
            />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={onInputKeyDown}
              placeholder="Cari judul atau isi materi"
              aria-label="Cari judul atau isi materi"
              role="combobox"
              aria-expanded={items.length > 0}
              aria-controls={listId}
              aria-activedescendant={
                items.length > 0 ? `${listId}-option-${activeIndex}` : undefined
              }
              autoComplete="off"
              className="h-14 min-w-0 flex-1 bg-transparent font-sans text-base outline-none placeholder:text-muted-foreground sm:text-sm"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={close}
              aria-label="Tutup pencarian"
              className="size-11 shrink-0 cursor-pointer rounded-lg sm:size-9"
            >
              <X className="size-5" aria-hidden />
            </Button>
          </div>

          <div
            id={listId}
            role="listbox"
            aria-label="Hasil pencarian"
            className="min-h-0 flex-1 overflow-y-auto px-2 pb-4"
          >
            {search.isError ? (
              <div className="px-3 py-8">
                <p className="font-sans text-sm">
                  Pencarian gagal dimuat. Coba lagi.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-3 h-10 cursor-pointer rounded-lg"
                  onClick={() => void search.refetch()}
                >
                  Coba lagi
                </Button>
              </div>
            ) : showEmpty ? (
              <p className="px-3 py-8 font-sans text-sm text-muted-foreground">
                Tidak ada hasil untuk kata kunci itu. Coba kata lain, misalnya
                backpropagation.
              </p>
            ) : (
              <>
                {search.isPending && debounced.length > 0 ? (
                  <p className="px-3 pt-4 font-sans text-sm text-muted-foreground">
                    Mencari materi
                  </p>
                ) : null}
                {group(
                  "Materi",
                  lessons.map((lesson) => ({
                    kind: "lesson" as const,
                    lesson,
                  })),
                  0,
                )}
                {group(
                  "Fase",
                  phases.map((phase) => ({ kind: "phase" as const, phase })),
                  lessons.length,
                )}
                {group(
                  "Halaman",
                  pages.map((page) => ({ kind: "page" as const, page })),
                  lessons.length + phases.length,
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

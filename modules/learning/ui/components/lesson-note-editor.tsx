"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { parseNoteBody, useLearningApi } from "./learning-api";

type SaveState = "idle" | "saving" | "saved" | "error";

/**
 * Catatan pribadi per materi (design.md 7.14). Tersimpan otomatis setelah
 * berhenti mengetik, dengan status yang terlihat. Catatan kosong yang
 * dihapus isinya ikut dihapus dari server.
 */
export function LessonNoteEditor({
  phaseSlug,
  lessonSlug,
}: {
  phaseSlug: string;
  lessonSlug: string;
}) {
  const api = useLearningApi();
  const queryClient = useQueryClient();
  const ref = { phaseSlug, lessonSlug };

  const noteQuery = useQuery(api.notes.getForLesson.queryOptions(ref));
  const [body, setBody] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const serverBody =
    noteQuery.data === undefined ? null : parseNoteBody(noteQuery.data);
  const value = body ?? serverBody ?? "";

  const effectiveLastSaved = lastSaved ?? serverBody;

  function invalidateNotes() {
    void queryClient.invalidateQueries({
      queryKey: api.notes.list.queryOptions().queryKey,
    });
    void queryClient.invalidateQueries({
      queryKey: api.notes.getForLesson.queryOptions(ref).queryKey,
    });
  }

  const upsert = useMutation(
    api.notes.upsert.mutationOptions({
      onSuccess: (_data, variables) => {
        setLastSaved(variables.body);
        setSaveState("saved");
        invalidateNotes();
      },
      onError: () => {
        setSaveState("error");
        toast.error("Gagal menyimpan. Coba lagi.");
      },
    }),
  );

  const remove = useMutation(
    api.notes.delete.mutationOptions({
      onSuccess: () => {
        setLastSaved("");
        setSaveState("saved");
        invalidateNotes();
      },
      onError: () => {
        setSaveState("error");
        toast.error("Gagal menyimpan. Coba lagi.");
      },
    }),
  );

  function save(next: string) {
    if (next === effectiveLastSaved) {
      setSaveState("saved");
      return;
    }
    setSaveState("saving");
    if (next.trim().length === 0) {
      remove.mutate(ref);
    } else {
      upsert.mutate({ ...ref, body: next });
    }
  }

  function onChange(next: string) {
    setBody(next);
    setSaveState("idle");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => save(next), 800);
  }

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const statusText =
    saveState === "saving"
      ? "Menyimpan"
      : saveState === "saved"
        ? "Tersimpan"
        : saveState === "error"
          ? "Gagal menyimpan. Coba lagi."
          : "";

  return (
    <section aria-label="Catatan pribadi" className="mt-12 max-w-[68ch]">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-sans text-xl leading-[1.35] font-semibold tracking-[-0.01em]">
          Catatan pribadi
        </h2>
        <p
          role="status"
          className={`font-sans text-[13px] ${
            saveState === "error"
              ? "text-destructive"
              : "text-muted-foreground"
          }`}
        >
          {statusText}
        </p>
      </div>

      {noteQuery.isPending ? (
        <Skeleton className="mt-3 h-32 w-full rounded-xl" />
      ) : noteQuery.isError ? (
        <div className="mt-3 rounded-xl border p-4">
          <p className="font-sans text-sm">
            Catatan gagal dimuat. Coba lagi.
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-3 h-10 cursor-pointer rounded-lg"
            onClick={() => void noteQuery.refetch()}
          >
            Coba lagi
          </Button>
        </div>
      ) : (
        <>
          <label htmlFor="lesson-note" className="sr-only">
            Catatan untuk materi ini
          </label>
          <Textarea
            id="lesson-note"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onBlur={() => {
              if (timer.current) window.clearTimeout(timer.current);
              if (body !== null) save(body);
            }}
            placeholder="Tulis catatan untuk materi ini"
            rows={5}
            className="mt-3 min-h-32 rounded-xl border-input bg-card px-4 py-3 font-sans text-base leading-[1.5] shadow-none sm:text-sm"
          />
          <p className="mt-2 font-sans text-[13px] text-muted-foreground">
            Catatan tersimpan otomatis dan hanya terlihat oleh kamu.
          </p>
        </>
      )}
    </section>
  );
}

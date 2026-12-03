"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { parseExercises, useLearningApi } from "./learning-api";

/**
 * Panel checklist latihan di halaman materi (design.md 7.14). Item
 * berasal dari bagian Exercises atau Latihan di materi; bagian itu tetap
 * tampil apa adanya di isi materi, panel ini hanya tempat mencentang.
 * Tidak tampil bila materi tidak punya latihan.
 */
export function ExerciseChecklist({ lessonId }: { lessonId: string }) {
  const api = useLearningApi();
  const queryClient = useQueryClient();
  const query = useQuery(api.exercises.listForLesson.queryOptions({ lessonId }));
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});

  const setChecked = useMutation(
    api.exercises.setChecked.mutationOptions({
      onSuccess: () => {
        // Override optimistis dipertahankan supaya centang tidak berkedip
        // balik selagi query dimuat ulang; nilainya sama dengan server.
        void queryClient.invalidateQueries({
          queryKey: api.exercises.listForLesson.queryOptions({ lessonId })
            .queryKey,
        });
        void queryClient.invalidateQueries({
          queryKey: api.activity.summary.queryOptions().queryKey,
        });
      },
      onError: (_error, variables) => {
        setOverrides((current) => {
          const next = { ...current };
          delete next[variables.itemKey];
          return next;
        });
        toast.error("Gagal menyimpan. Coba lagi.");
      },
    }),
  );

  if (query.isPending) {
    return (
      <section
        aria-label="Latihan"
        aria-busy="true"
        className="mt-10 rounded-xl border bg-card p-5 sm:p-6"
      >
        <span className="sr-only">Memuat latihan.</span>
        <Skeleton className="h-5 w-24" />
        <Skeleton className="mt-4 h-11 w-full" />
        <Skeleton className="mt-2 h-11 w-full" />
      </section>
    );
  }

  if (query.isError) {
    return (
      <section
        aria-label="Latihan"
        className="mt-10 rounded-xl border bg-card p-5 sm:p-6"
      >
        <h2 className="font-sans text-base font-semibold">Latihan</h2>
        <p className="mt-2 font-sans text-sm text-muted-foreground">
          Daftar latihan gagal dimuat.
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={() => void query.refetch()}
          className="mt-3 h-11 cursor-pointer rounded-lg border-input px-4 font-sans text-sm shadow-none sm:h-10"
        >
          Coba lagi
        </Button>
      </section>
    );
  }

  const { items } = parseExercises(query.data);
  if (items.length === 0) return null;

  const checkedCount = items.filter(
    (item) => overrides[item.itemKey] ?? item.checked,
  ).length;

  return (
    <section
      aria-label="Latihan"
      className="mt-10 rounded-xl border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-sans text-base font-semibold">Latihan</h2>
        <p className="font-sans text-[13px] tabular-nums text-muted-foreground">
          {checkedCount} dari {items.length} selesai
        </p>
      </div>
      <ul className="mt-2 divide-y divide-border">
        {items.map((item) => {
          const checked = overrides[item.itemKey] ?? item.checked;
          const inputId = `exercise-${item.itemKey}`;
          return (
            <li key={item.itemKey}>
              <label
                htmlFor={inputId}
                className="flex min-h-11 cursor-pointer items-start gap-3 py-3"
              >
                <input
                  id={inputId}
                  type="checkbox"
                  checked={checked}
                  onChange={(event) => {
                    const next = event.target.checked;
                    setOverrides((current) => ({
                      ...current,
                      [item.itemKey]: next,
                    }));
                    setChecked.mutate({
                      lessonId,
                      itemKey: item.itemKey,
                      checked: next,
                    });
                  }}
                  className="mt-0.5 size-[18px] shrink-0 cursor-pointer rounded accent-primary outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                />
                <span
                  className={`font-sans text-sm leading-[1.5] ${
                    checked ? "text-muted-foreground" : "text-foreground"
                  }`}
                >
                  {item.text}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import { derivePhaseStatus } from "@/modules/learning/lib/progress";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PhaseRow } from "./phase-row";

const FILTERS = [
  { value: "semua", label: "Semua" },
  { value: "sedang", label: "Sedang dipelajari" },
  { value: "selesai", label: "Selesai" },
  { value: "belum", label: "Belum dimulai" },
] as const;

type PhaseFilter = (typeof FILTERS)[number]["value"];

/**
 * Daftar fase berbentuk baris (design.md 7.4). Di katalog, filter status
 * berjalan di client dari data fase yang sudah dimuat.
 */
export function PhaseList({
  showTagline = false,
  filterable = false,
}: {
  showTagline?: boolean;
  filterable?: boolean;
}) {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.catalog.phases.queryOptions());
  const [filter, setFilter] = useState<PhaseFilter>("semua");

  if (data.length === 0) {
    return (
      <div className="rounded-xl border p-6">
        <p className="font-sans text-sm font-medium">
          Konten belum disinkronkan
        </p>
        <p className="mt-1 font-sans text-sm text-muted-foreground">
          Katalog masih kosong. Jalankan{" "}
          <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.875em]">
            npm run content:sync
          </code>{" "}
          untuk mengisi kurikulum.
        </p>
      </div>
    );
  }

  const visible = data.filter((phase) => {
    if (!filterable || filter === "semua") return true;
    const status = derivePhaseStatus(phase.completedCount, phase.lessonCount);
    if (filter === "selesai") return status === "COMPLETED";
    if (filter === "sedang") return status === "IN_PROGRESS";
    return status === null;
  });

  return (
    <div>
      {filterable ? (
        <div
          role="group"
          aria-label="Filter status fase"
          className="mb-4 flex flex-wrap gap-2"
        >
          {FILTERS.map((item) => {
            const isActive = filter === item.value;
            return (
              <Button
                key={item.value}
                type="button"
                variant={isActive ? "default" : "outline"}
                aria-pressed={isActive}
                onClick={() => setFilter(item.value)}
                className={`h-11 cursor-pointer rounded-lg px-4 font-sans text-sm sm:h-10 ${
                  isActive ? "" : "border-input shadow-none"
                }`}
              >
                {item.label}
              </Button>
            );
          })}
        </div>
      ) : null}
      {visible.length === 0 ? (
        <div className="rounded-xl border p-6">
          <p className="font-sans text-sm">
            Tidak ada fase dengan status itu.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setFilter("semua")}
            className="mt-4 h-11 cursor-pointer rounded-lg border-input shadow-none sm:h-10"
          >
            Lihat semua fase
          </Button>
        </div>
      ) : (
        <ul className="divide-y border-y">
          {visible.map((phase) => (
            <li key={phase.id}>
              <PhaseRow
                number={phase.number}
                slug={phase.slug}
                title={phase.title}
                tagline={phase.tagline}
                lessonCount={phase.lessonCount}
                completedCount={phase.completedCount}
                showTagline={showTagline}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { parseActivitySummary, useLearningApi } from "./learning-api";

const WEEKDAY_LABELS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function formatDay(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  return `${date} ${MONTH_LABELS[month - 1] ?? ""} ${year}`;
}

function heatmapClass(count: number): string {
  if (count <= 0) return "bg-muted";
  if (count === 1) return "bg-primary/25";
  if (count === 2) return "bg-primary/45";
  if (count === 3) return "bg-primary/70";
  return "bg-primary";
}

/**
 * Streak, target mingguan, dan heatmap aktivitas di dashboard
 * (design.md 7.7). Satu panel ringkasan, bukan deretan kartu statistik.
 * Angka seluruhnya dari activity.summary; pengguna baru melihat state
 * kosong, bukan streak karangan.
 */
export function ActivityPanel() {
  const api = useLearningApi();
  const query = useQuery(api.activity.summary.queryOptions());
  const data =
    query.data === undefined ? null : parseActivitySummary(query.data);

  return (
    <section
      aria-label="Aktivitas belajar"
      className="rounded-xl border bg-card p-5 sm:p-6"
    >
      <h2 className="font-sans text-base font-semibold">Aktivitas belajar</h2>

      {query.isPending ? (
        <div aria-busy="true" className="mt-4">
          <span className="sr-only">Memuat aktivitas belajar.</span>
          <Skeleton className="h-9 w-40" />
          <Skeleton className="mt-4 h-24 w-full max-w-sm" />
        </div>
      ) : query.isError || !data ? (
        <div className="mt-3">
          <p className="font-sans text-sm text-muted-foreground">
            Aktivitas belajar gagal dimuat.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => void query.refetch()}
            className="mt-3 h-11 cursor-pointer rounded-lg border-input px-4 font-sans text-sm shadow-none sm:h-10"
          >
            Coba lagi
          </Button>
        </div>
      ) : !data.hasActivity ? (
        <p className="mt-3 max-w-prose font-sans text-sm text-muted-foreground">
          Belum ada aktivitas belajar. Buka materi pertama untuk memulai
          streak dan mengisi heatmap 12 minggu terakhir.
        </p>
      ) : (
        <div className="mt-4 flex flex-col gap-8 lg:flex-row lg:gap-12">
          <div className="shrink-0">
            <p className="flex items-baseline gap-2">
              <span className="font-sans text-[32px] leading-[1.1] font-semibold tabular-nums">
                {data.streak}
              </span>
              <span className="font-sans text-sm text-muted-foreground">
                hari beruntun
              </span>
            </p>
            <p className="mt-2 max-w-xs font-sans text-sm text-muted-foreground">
              {data.activeToday
                ? "Sudah belajar hari ini."
                : data.streak > 0
                  ? "Streak masih hidup. Belajar hari ini supaya tidak putus."
                  : "Belajar hari ini untuk memulai streak lagi."}
            </p>

            <div className="mt-6">
              <p className="font-sans text-sm tabular-nums">
                <span className="font-medium">
                  {data.weekly.activeDays} dari {data.weekly.target} hari
                </span>{" "}
                <span className="text-muted-foreground">minggu ini</span>
              </p>
              <ol className="mt-3 flex gap-2" aria-label="Hari aktif minggu ini">
                {data.weekly.days.map((day, index) => (
                  <li
                    key={day.day}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <span
                      aria-hidden
                      className={`flex size-8 items-center justify-center rounded-full border ${
                        day.active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-muted text-muted-foreground"
                      } ${
                        day.isToday
                          ? "ring-2 ring-ring ring-offset-2 ring-offset-card"
                          : ""
                      }`}
                    >
                      {day.active ? <Check className="size-4" /> : null}
                    </span>
                    <span className="font-sans text-[11px] text-muted-foreground">
                      {WEEKDAY_LABELS[index]}
                    </span>
                    <span className="sr-only">
                      {formatDay(day.day)}
                      {day.active ? ", aktif" : ", belum aktif"}
                      {day.isToday ? ", hari ini" : ""}
                    </span>
                  </li>
                ))}
              </ol>
              {data.weekly.activeDays >= data.weekly.target ? (
                <p className="mt-3 font-sans text-sm text-muted-foreground">
                  Target minggu ini tercapai.
                </p>
              ) : null}
            </div>
          </div>

          <div className="min-w-0">
            <p className="font-sans text-[13px] font-medium text-muted-foreground">
              12 minggu terakhir
            </p>
            <Heatmap days={data.heatmap} />
            <div className="mt-3 flex items-center gap-1.5 font-sans text-[11px] text-muted-foreground">
              <span className="mr-1">Sedikit</span>
              {[0, 1, 2, 3, 4].map((count) => (
                <span
                  key={count}
                  aria-hidden
                  className={`size-3 rounded-[3px] ${heatmapClass(count)}`}
                />
              ))}
              <span className="ml-1">Banyak</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Heatmap({ days }: { days: { day: string; count: number }[] }) {
  if (days.length === 0) return null;
  // Geser kolom pertama supaya baris selalu Senin sampai Minggu.
  const firstDow = new Date(`${days[0].day}T00:00:00Z`).getUTCDay();
  const padding = (firstDow + 6) % 7;
  const activeDays = days.filter((day) => day.count > 0).length;

  return (
    <div
      role="img"
      aria-label={`Heatmap aktivitas 12 minggu terakhir: ${activeDays} hari aktif dari ${days.length} hari.`}
      className="mt-3 grid w-fit grid-flow-col grid-rows-7 gap-[3px]"
    >
      {Array.from({ length: padding }, (_, index) => (
        <span key={`pad-${index}`} aria-hidden className="size-3" />
      ))}
      {days.map((day) => (
        <span
          key={day.day}
          aria-hidden
          title={
            day.count > 0
              ? `${formatDay(day.day)}: ${day.count} aktivitas`
              : `${formatDay(day.day)}: tidak ada aktivitas`
          }
          className={`size-3 rounded-[3px] ${heatmapClass(day.count)}`}
        />
      ))}
    </div>
  );
}

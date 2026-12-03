"use client";

import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  AdminError,
  AdminPageShell,
  AdminSkeleton,
  formatAdminDateTime,
} from "./admin-shared";

const REPORT_LABELS: Record<string, string> = {
  added: "Materi baru",
  updated: "Materi diperbarui",
  unchanged: "Materi tidak berubah",
  deactivated: "Materi dinonaktifkan",
  translated: "Materi diterjemahkan",
  untranslated: "Materi belum diterjemahkan",
};

export function SyncStatusPanel() {
  const trpc = useTRPC();
  const query = useQuery(trpc.admin.syncStatus.queryOptions());

  return (
    <section aria-labelledby="sync-heading">
      <h2 id="sync-heading" className="text-base font-semibold">
        Sinkronisasi konten
      </h2>
      <div className="mt-3 rounded-xl border border-border bg-card p-5">
        {query.isPending ? (
          <div aria-hidden className="h-20 animate-pulse rounded-lg bg-muted" />
        ) : query.isError ? (
          <AdminError onRetry={() => void query.refetch()} />
        ) : !query.data ? (
          <p className="text-sm text-muted-foreground">
            Belum ada catatan sinkronisasi. Sinkronisasi pertama dijalankan
            dari CLI dengan perintah npm run content:sync.
          </p>
        ) : (
          <>
            <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-muted-foreground">Terakhir disinkronkan</dt>
                <dd className="mt-0.5 font-medium tabular-nums">
                  {formatAdminDateTime(query.data.syncedAt)} WIB
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Commit upstream</dt>
                <dd className="mt-0.5 font-mono text-[13px] font-medium">
                  {query.data.shaShort}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Fase dan materi aktif</dt>
                <dd className="mt-0.5 font-medium tabular-nums">
                  {query.data.phases} fase, {query.data.lessonsActive} materi
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Materi dilewati</dt>
                <dd className="mt-0.5 font-medium tabular-nums">
                  {query.data.lessonsSkipped}
                </dd>
              </div>
            </dl>
            {Object.keys(query.data.report).length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-border pt-4 text-[13px] text-muted-foreground">
                {Object.entries(query.data.report)
                  .filter(([key]) => key in REPORT_LABELS)
                  .map(([key, value]) => (
                    <li key={key} className="tabular-nums">
                      {REPORT_LABELS[key]}: {value}
                    </li>
                  ))}
              </ul>
            ) : null}
          </>
        )}
        <p className="mt-4 text-[13px] text-muted-foreground">
          Sinkronisasi tidak dijalankan dari web karena ingest membaca repo
          upstream dan menulis banyak materi sekaligus. Jalankan dari CLI
          dengan npm run content:sync, lalu status terbaru tampil di sini.
        </p>
      </div>
    </section>
  );
}

export default function AdminOverview() {
  const trpc = useTRPC();
  const query = useQuery(trpc.admin.summary.queryOptions());

  return (
    <AdminPageShell
      title="Ringkasan"
      description="Keadaan pengguna dan materi AIE Learn saat ini, dari data yang tersimpan di database."
    >
      {query.isPending ? (
        <AdminSkeleton />
      ) : query.isError || !query.data ? (
        <AdminError onRetry={() => void query.refetch()} />
      ) : (
        <section
          aria-label="Angka utama"
          className="rounded-xl border border-border bg-card p-5 sm:p-6"
        >
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <div>
              <p className="text-sm text-muted-foreground">Total pengguna</p>
              <p className="mt-1 text-4xl font-semibold tabular-nums tracking-[-0.02em]">
                {query.data.totalUsers.toLocaleString("id-ID")}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                <span className="font-medium text-foreground tabular-nums">
                  {query.data.activeUsers7d.toLocaleString("id-ID")}
                </span>{" "}
                aktif dalam 7 hari terakhir, dihitung dari aktivitas belajar
                dan materi terakhir dibuka.
              </p>
              <Link
                href="/admin/users"
                className="mt-4 inline-flex min-h-11 items-center rounded-md text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                Lihat pengguna
              </Link>
            </div>
            <dl className="divide-y divide-border text-sm">
              <div className="flex items-baseline justify-between gap-4 pb-3">
                <dt className="text-muted-foreground">
                  Materi selesai, semua pengguna
                </dt>
                <dd className="text-lg font-semibold tabular-nums">
                  {query.data.completedTotal.toLocaleString("id-ID")}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-muted-foreground">Materi aktif</dt>
                <dd className="text-lg font-semibold tabular-nums">
                  {query.data.activeLessons.toLocaleString("id-ID")}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 pt-3">
                <dt className="text-muted-foreground">Fase aktif</dt>
                <dd className="text-lg font-semibold tabular-nums">
                  {query.data.activePhases.toLocaleString("id-ID")}
                </dd>
              </div>
            </dl>
          </div>
        </section>
      )}
      <SyncStatusPanel />
    </AdminPageShell>
  );
}

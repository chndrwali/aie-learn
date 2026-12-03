"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";
import { SyncStatusPanel } from "./admin-overview";
import { AdminError, AdminPageShell, AdminSkeleton } from "./admin-shared";

export default function AdminContent() {
  const trpc = useTRPC();
  const query = useQuery(trpc.admin.phases.queryOptions());
  const phases = query.data ?? [];
  const maxPercent = Math.max(1, ...phases.map((p) => p.completionPercent));

  return (
    <AdminPageShell
      title="Konten"
      description="Penyelesaian tiap fase oleh pengguna yang pernah mulai belajar di fase itu."
    >
      <SyncStatusPanel />

      {query.isPending ? (
        <AdminSkeleton />
      ) : query.isError ? (
        <AdminError onRetry={() => void query.refetch()} />
      ) : phases.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-medium">Belum ada fase aktif.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Fase tampil setelah sinkronisasi konten pertama dijalankan dari
            CLI.
          </p>
        </div>
      ) : (
        <>
          <section aria-labelledby="chart-heading">
            <h2 id="chart-heading" className="text-base font-semibold">
              Rata-rata penyelesaian per fase
            </h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Persen materi selesai dari seluruh materi fase, dirata-rata
              atas pengguna yang pernah mulai. Skala batang mengikuti fase
              tertinggi.
            </p>
            <ul className="mt-4 space-y-2 rounded-xl border border-border bg-card p-5">
              {phases.map((phase) => (
                <li
                  key={phase.id}
                  className="grid grid-cols-[3.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 text-[13px]"
                >
                  <span className="text-muted-foreground">
                    Fase {phase.number}
                  </span>
                  <span
                    role="progressbar"
                    aria-label={`Fase ${phase.number}, ${phase.title}`}
                    aria-valuenow={Math.round(phase.completionPercent)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-3 overflow-hidden rounded-sm bg-muted"
                  >
                    <span
                      className="block h-full rounded-sm bg-primary"
                      style={{
                        width: `${(phase.completionPercent / maxPercent) * 100}%`,
                      }}
                    />
                  </span>
                  <span className="text-right font-medium tabular-nums">
                    {phase.completionPercent.toLocaleString("id-ID")}%
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="phase-table-heading">
            <h2 id="phase-table-heading" className="text-base font-semibold">
              Fase
            </h2>
            <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-card">
              <Table className="min-w-[640px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Fase</TableHead>
                    <TableHead className="text-right">Materi</TableHead>
                    <TableHead className="text-right">Pernah mulai</TableHead>
                    <TableHead className="text-right">Total selesai</TableHead>
                    <TableHead className="text-right">
                      Rata-rata penyelesaian
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {phases.map((phase) => (
                    <TableRow key={phase.id}>
                      <TableCell>
                        <span className="text-muted-foreground tabular-nums">
                          {String(phase.number).padStart(2, "0")}
                        </span>{" "}
                        <span className="font-medium">{phase.title}</span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {phase.lessonCount}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {phase.starters}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {phase.completedTotal}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {phase.completionPercent.toLocaleString("id-ID")}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        </>
      )}
    </AdminPageShell>
  );
}

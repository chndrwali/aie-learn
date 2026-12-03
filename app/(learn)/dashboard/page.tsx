import { getSession } from "@/hooks/get-session";
import { ActivityPanel } from "@/modules/learning/ui/components/activity-panel";
import { ContinueCard } from "@/modules/learning/ui/components/continue-card";
import { DashboardPhaseMap } from "@/modules/learning/ui/components/dashboard-phase-map";
import { PhaseList } from "@/modules/learning/ui/components/phase-list";
import { RecentActivity } from "@/modules/learning/ui/components/recent-activity";
import { TotalProgress } from "@/modules/learning/ui/components/total-progress";
import { HydrateClient, prefetch, trpc } from "@/trpc/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Progress belajar dan materi berikutnya di AIE Learn.",
};

/**
 * Dashboard learner (FR-011, DESIGN.md §4): sapaan, kartu Lanjutkan
 * belajar, progres total, peta kurikulum, daftar semua fase, 5 aktivitas
 * terakhir.
 */
export default async function DashboardPage() {
  const session = await getSession();
  const firstName = session?.user?.name?.split(" ")[0];

  await Promise.all([
    prefetch(trpc.progress.continue.queryOptions()),
    prefetch(trpc.progress.overview.queryOptions()),
    prefetch(trpc.catalog.phases.queryOptions()),
  ]);

  return (
    <HydrateClient>
      <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="font-sans text-2xl leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[28px]">
          Halo{firstName ? `, ${firstName}` : ""}.
        </h1>
        <div className="mt-6">
          <ContinueCard />
        </div>
        <div className="mt-8">
          <TotalProgress />
        </div>
        <div className="mt-8">
          <ActivityPanel />
        </div>
        <section aria-label="Peta kurikulum" className="mt-10">
          <h2 className="mb-3 font-sans text-base font-semibold">
            Peta kurikulum
          </h2>
          <DashboardPhaseMap />
        </section>
        <section aria-label="Semua fase" className="mt-10">
          <h2 className="mb-3 font-sans text-base font-semibold">
            Semua fase
          </h2>
          <PhaseList />
        </section>
        <section aria-label="Aktivitas terakhir" className="mt-10">
          <h2 className="mb-3 font-sans text-base font-semibold">
            Aktivitas terakhir
          </h2>
          <RecentActivity />
        </section>
      </div>
    </HydrateClient>
  );
}

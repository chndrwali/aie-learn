"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { LearnerBreadcrumbs } from "@/modules/learning/ui/components/learner-breadcrumbs";
import { SearchCommand } from "@/modules/learning/ui/components/search-command";

/**
 * Topbar learner (design.md bagian 7.2): tinggi 56px, border bawah, tanpa
 * bayangan dan tanpa blur. Kiri trigger sidebar dan breadcrumb, kanan
 * pencarian Cmd+K. Toggle tema dan menu akun ada di sidebar. Di mobile
 * pencarian dibuka dari bottom nav, jadi pemicunya disembunyikan di sini
 * tetapi komponennya tetap terpasang agar pintasan keyboard tetap jalan.
 */
export default function LearnerHeader() {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
      <SidebarTrigger
        aria-label="Buka atau tutup menu"
        className="-ml-2 size-11 shrink-0 lg:size-9"
      />
      <div className="min-w-0 flex-1 truncate">
        <LearnerBreadcrumbs />
      </div>
      <div className="ml-auto hidden shrink-0 lg:block">
        <SearchCommand />
      </div>
    </header>
  );
}

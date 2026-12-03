import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import LearnerBottomNav from "@/modules/learning/ui/layout/learner-bottom-nav";
import LearnerHeader from "@/modules/learning/ui/layout/learner-header";
import LearnerSidebar from "@/modules/learning/ui/layout/learner-sidebar";
import { cookies } from "next/headers";

/**
 * Shell learner (design.md bagian 5 dan 7): sidebar 260px, topbar 56px,
 * bottom nav di mobile, dan main sebagai target skip link. Status sidebar
 * disimpan di cookie sidebar_state mengikuti pola shell admin.
 */
export default async function LearnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      style={{ "--sidebar-width": "260px" } as React.CSSProperties}
    >
      <LearnerSidebar />
      <SidebarInset className="min-w-0">
        <LearnerHeader />
        <main
          id="main-content"
          className="min-w-0 flex-1 pb-[calc(3.5rem+env(safe-area-inset-bottom))] lg:pb-0"
        >
          {children}
        </main>
      </SidebarInset>
      <LearnerBottomNav />
    </SidebarProvider>
  );
}

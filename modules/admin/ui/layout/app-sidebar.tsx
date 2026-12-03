"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useCurrentUser } from "@/hooks/use-current-user";
import { signOut } from "@/lib/auth-client";
import {
  adminNavItems,
  isAdminNavItemActive,
} from "@/modules/admin/ui/config/nav-config";
import { ArrowLeft, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

/**
 * Sidebar admin (design.md bagian 7.1): shell yang sama dengan area
 * belajar, grup Admin terpisah, tanpa menu demo starter.
 */
export default function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  const { user } = useCurrentUser();

  const handleSignOut = async () => {
    await signOut({
      fetchOptions: {
        onSuccess: () => router.push("/login"),
        onError: () => {
          toast.error("Gagal keluar. Coba lagi.");
        },
      },
    });
  };

  return (
    <Sidebar collapsible="icon">
      <div className="flex h-14 shrink-0 items-center border-b border-sidebar-border px-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
        <Link
          href="/admin/dashboard"
          onClick={() => setOpenMobile(false)}
          className="flex min-h-11 items-center rounded-md text-base font-semibold tracking-[-0.01em] outline-none focus-visible:ring-2 focus-visible:ring-ring group-data-[collapsible=icon]:hidden"
        >
          AIE Learn
        </Link>
        <Link
          href="/admin/dashboard"
          aria-label="AIE Learn, ke ringkasan admin"
          className="hidden min-h-11 items-center rounded-md text-base font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring group-data-[collapsible=icon]:flex"
        >
          A
        </Link>
      </div>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Admin</SidebarGroupLabel>
          <SidebarMenu>
            {adminNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = isAdminNavItemActive(item.url, pathname);
              return (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    tooltip={item.title}
                    isActive={isActive}
                    className="h-11 text-sm text-muted-foreground data-[active=true]:text-sidebar-accent-foreground data-[active=true]:shadow-[inset_2px_0_0_0_var(--primary)] lg:h-10 [&>svg]:size-5"
                  >
                    <Link
                      href={item.url}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setOpenMobile(false)}
                    >
                      <Icon aria-hidden />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Dashboard belajar"
              className="h-11 text-sm text-muted-foreground lg:h-10 [&>svg]:size-5"
            >
              <Link href="/dashboard" onClick={() => setOpenMobile(false)}>
                <ArrowLeft aria-hidden />
                <span>Dashboard belajar</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Keluar"
              onClick={() => void handleSignOut()}
              className="h-11 text-sm text-muted-foreground lg:h-10 [&>svg]:size-5"
            >
              <LogOut aria-hidden />
              <span>Keluar{user?.name ? `, ${user.name}` : ""}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

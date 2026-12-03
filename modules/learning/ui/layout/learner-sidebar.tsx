"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useCurrentUser } from "@/hooks/use-current-user";
import { signOut } from "@/lib/auth-client";
import {
  isLearnerNavItemActive,
  learnerNavItems,
} from "@/modules/learning/ui/config/nav-config";
import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";
import { ChevronsUpDown, LogOut, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

/**
 * Sidebar learner (design.md bagian 7.1): lebar 260px diatur di
 * learner-layout, nama produk sebagai teks, menu halaman yang sudah ada,
 * ringkasan progres total dari data asli, toggle tema, dan menu akun.
 */
export default function LearnerSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon">
      <div className="flex h-14 shrink-0 items-center border-b border-sidebar-border px-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
        <Link
          href="/dashboard"
          onClick={() => setOpenMobile(false)}
          className="flex min-h-11 items-center rounded-md text-base font-semibold tracking-[-0.01em] outline-none focus-visible:ring-2 focus-visible:ring-ring group-data-[collapsible=icon]:hidden"
        >
          AIE Learn
        </Link>
        <Link
          href="/dashboard"
          aria-label="AIE Learn, ke dashboard"
          className="hidden min-h-11 items-center rounded-md text-base font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring group-data-[collapsible=icon]:flex"
        >
          A
        </Link>
      </div>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {learnerNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = isLearnerNavItemActive(item.url, pathname);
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

        <SidebarProgressSummary />
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <ThemeToggle />
        <AccountMenu />
      </SidebarFooter>
    </Sidebar>
  );
}

function SidebarProgressSummary() {
  const trpc = useTRPC();
  const { data, isPending, isError } = useQuery(
    trpc.progress.overview.queryOptions(),
  );

  return (
    <div className="px-4 py-3 group-data-[collapsible=icon]:hidden">
      <p className="text-[13px] text-muted-foreground">Progres total</p>
      {isPending ? (
        <div aria-hidden className="mt-2 space-y-2">
          <div className="h-5 w-16 animate-pulse rounded bg-muted" />
          <div className="h-1.5 w-full animate-pulse rounded-full bg-muted" />
          <div className="h-4 w-28 animate-pulse rounded bg-muted" />
        </div>
      ) : isError || !data ? (
        <p className="mt-1 text-[13px] text-muted-foreground">
          Progres belum bisa dimuat.
        </p>
      ) : (
        <>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {data.percent}%
          </p>
          <div
            role="progressbar"
            aria-label={`Progres total: ${data.completed} dari ${data.totalLessons} materi selesai`}
            aria-valuenow={data.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out motion-reduce:transition-none"
              style={{ width: `${data.percent}%` }}
            />
          </div>
          <p className="mt-1.5 text-[13px] tabular-nums text-muted-foreground">
            {data.completed} dari {data.totalLessons} materi
          </p>
        </>
      )}
    </div>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Ganti tema terang atau gelap"
      className="flex h-11 w-full items-center gap-2 rounded-md px-2 text-sm text-muted-foreground outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-ring lg:h-10 group-data-[collapsible=icon]:justify-center"
    >
      <Sun aria-hidden className="size-5 shrink-0 dark:hidden" />
      <Moon aria-hidden className="hidden size-5 shrink-0 dark:block" />
      <span className="group-data-[collapsible=icon]:hidden">Ganti tema</span>
    </button>
  );
}

function AccountMenu() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const [signingOut, setSigningOut] = useState(false);

  if (!user) {
    return (
      <div
        aria-hidden
        className="h-11 animate-pulse rounded-md bg-muted group-data-[collapsible=icon]:size-10"
      />
    );
  }

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  async function handleSignOut() {
    setSigningOut(true);
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          toast.success("Sudah keluar. Sampai jumpa lagi.");
          router.push("/login");
          router.refresh();
        },
        onError: () => {
          setSigningOut(false);
          toast.error("Gagal keluar. Coba lagi.");
        },
      },
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Menu akun ${user.name}`}
          className="flex min-h-11 w-full items-center gap-2 rounded-md px-2 text-left outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-sidebar-accent group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-[13px] font-medium text-secondary-foreground"
          >
            {initials || "A"}
          </span>
          <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <span className="block truncate text-sm font-medium">
              {user.name}
            </span>
            <span className="block truncate text-[13px] text-muted-foreground">
              {user.email}
            </span>
          </span>
          <ChevronsUpDown
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="start"
        sideOffset={4}
        className="w-56 rounded-2xl"
      >
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate text-sm font-medium">
            {user.name}
          </span>
          <span className="block truncate text-[13px] text-muted-foreground">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={signingOut}
          onSelect={(event) => {
            event.preventDefault();
            void handleSignOut();
          }}
          className="min-h-11 cursor-pointer lg:min-h-10"
        >
          <LogOut aria-hidden className="size-4" />
          {signingOut ? "Keluar..." : "Keluar"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

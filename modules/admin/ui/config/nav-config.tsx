import {
  BookOpen,
  LayoutDashboard,
  Users,
  type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
};

/** Navigasi admin gelombang 2: hanya halaman yang sudah ada. */
export const adminNavItems: AdminNavItem[] = [
  { title: "Ringkasan", url: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Konten", url: "/admin/content", icon: BookOpen },
  { title: "Pengguna", url: "/admin/users", icon: Users },
];

export function isAdminNavItemActive(url: string, pathname: string) {
  return pathname === url || pathname.startsWith(`${url}/`);
}

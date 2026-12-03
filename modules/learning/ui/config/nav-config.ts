import {
  BookOpen,
  LayoutDashboard,
  NotebookPen,
  type LucideIcon,
} from "lucide-react";

export type LearnerNavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
};

/**
 * Navigasi learner gelombang 1 (design.md bagian 7.1): hanya halaman yang
 * sudah ada. Jalur belajar, Profil, Kuis, dan Sertifikat menyusul di
 * gelombang berikutnya dan tidak tampil sebelum halamannya dibangun.
 */
export const learnerNavItems: LearnerNavItem[] = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Kurikulum", url: "/curriculum", icon: BookOpen },
  { title: "Catatan", url: "/notes", icon: NotebookPen },
];

/** Item aktif untuk sebuah pathname, termasuk halaman materi di /learn. */
export function isLearnerNavItemActive(url: string, pathname: string) {
  if (url === "/curriculum") {
    return (
      pathname.startsWith("/curriculum") || pathname.startsWith("/learn")
    );
  }
  return pathname === url || pathname.startsWith(`${url}/`);
}

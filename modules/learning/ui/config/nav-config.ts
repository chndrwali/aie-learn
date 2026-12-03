import {
  BookOpen,
  LayoutDashboard,
  NotebookPen,
  Route,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export type LearnerNavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
};

/**
 * Navigasi learner (design.md bagian 7.1): hanya halaman yang sudah ada.
 * Jalur belajar dan Profil masuk di gelombang 2. Kuis dan Sertifikat
 * menyusul di gelombang 3 dan tidak tampil sebelum halamannya dibangun.
 */
export const learnerNavItems: LearnerNavItem[] = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Kurikulum", url: "/curriculum", icon: BookOpen },
  { title: "Jalur belajar", url: "/paths", icon: Route },
  { title: "Catatan", url: "/notes", icon: NotebookPen },
  { title: "Profil", url: "/profile", icon: UserRound },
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

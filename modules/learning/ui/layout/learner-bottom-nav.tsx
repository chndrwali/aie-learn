"use client";

import {
  isLearnerNavItemActive,
  learnerNavItems,
} from "@/modules/learning/ui/config/nav-config";
import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Bottom nav mobile (design.md bagian 9): Dashboard, Kurikulum, Cari,
 * Catatan. Tinggi 56px ditambah safe area bawah, target tap penuh satu
 * sel. Profil belum ada halamannya di gelombang ini, jadi tidak tampil.
 * Tombol Cari membuka dialog SearchCommand yang terpasang di header lewat
 * pintasan keyboard yang sama dengan Cmd+K.
 */
export default function LearnerBottomNav() {
  const pathname = usePathname();
  const [dashboard, curriculum, notes] = learnerNavItems;

  function openSearch() {
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "k",
        metaKey: true,
        ctrlKey: true,
        bubbles: true,
      }),
    );
  }

  const cellClassName =
    "flex h-14 flex-col items-center justify-center gap-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

  function linkClassName(url: string) {
    return isLearnerNavItemActive(url, pathname)
      ? `${cellClassName} bg-accent font-medium text-accent-foreground`
      : `${cellClassName} text-muted-foreground`;
  }

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="grid grid-cols-4">
        {[dashboard, curriculum].map((item) => {
          const Icon = item.icon;
          const isActive = isLearnerNavItemActive(item.url, pathname);
          return (
            <li key={item.url}>
              <Link
                href={item.url}
                aria-current={isActive ? "page" : undefined}
                className={linkClassName(item.url)}
              >
                <Icon aria-hidden className="size-5" />
                {item.title}
              </Link>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            onClick={openSearch}
            className={`${cellClassName} w-full text-muted-foreground`}
          >
            <Search aria-hidden className="size-5" />
            Cari
          </button>
        </li>
        <li>
          <Link
            href={notes.url}
            aria-current={
              isLearnerNavItemActive(notes.url, pathname) ? "page" : undefined
            }
            className={linkClassName(notes.url)}
          >
            <notes.icon aria-hidden className="size-5" />
            {notes.title}
          </Link>
        </li>
      </ul>
    </nav>
  );
}

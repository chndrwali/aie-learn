import { LayoutDashboard } from "lucide-react";

export type SearchItem = {
  title: string;
  url: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
  shortcut?: string[];
};

export const searchItems: SearchItem[] = [
  {
    title: "Dashboard",
    url: "/admin/dashboard",
    group: "Halaman",
    icon: LayoutDashboard,
    shortcut: ["d", "d"],
  },
];

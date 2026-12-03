import AdminOverview from "@/modules/admin/ui/components/admin-overview";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ringkasan admin",
  description: "Ringkasan pengguna dan materi AIE Learn.",
  robots: { index: false, follow: false },
};

export default function AdminDashboardPage() {
  return <AdminOverview />;
}

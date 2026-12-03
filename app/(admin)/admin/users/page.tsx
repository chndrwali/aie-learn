import AdminUsers from "@/modules/admin/ui/components/admin-users";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pengguna admin",
  description: "Daftar pengguna AIE Learn beserta peran dan statusnya.",
  robots: { index: false, follow: false },
};

export default function AdminUsersPage() {
  return <AdminUsers />;
}

import AdminContent from "@/modules/admin/ui/components/admin-content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Konten admin",
  description: "Sinkronisasi konten dan penyelesaian per fase AIE Learn.",
  robots: { index: false, follow: false },
};

export default function AdminContentPage() {
  return <AdminContent />;
}

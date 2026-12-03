import { NotesLibrary } from "@/modules/learning/ui/components/notes-library";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Catatan",
  description: "Catatan pribadi dan materi tersimpan di AIE Learn.",
};

export default function NotesPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-sans text-2xl leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[28px]">
        Catatan
      </h1>
      <p className="mt-2 font-sans text-sm text-muted-foreground">
        Catatan yang kamu tulis di halaman materi dan materi yang kamu simpan.
      </p>
      <NotesLibrary />
    </div>
  );
}

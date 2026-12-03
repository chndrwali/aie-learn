import { Button } from "@/components/ui/button";
import { headers } from "next/headers";
import Link from "next/link";

/**
 * Materi tidak ditemukan (front-end-flow.md): kembali ke daftar fase.
 * Fase dibaca dari path yang diminta (header x-pathname dari proxy);
 * tanpa itu, fallback ke /curriculum.
 */
export default async function LessonNotFound() {
  const headersList = await headers();
  const path = headersList.get("x-pathname") ?? "";
  const match = /^\/learn\/([^/]+)/.exec(path);
  const backHref = match ? `/curriculum/${match[1]}` : "/curriculum";

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-4 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-sans text-2xl leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[28px]">
        Materi tidak ditemukan
      </h1>
      <p className="font-sans text-sm text-muted-foreground">
        Materi tidak ditemukan. Kembali ke daftar fase.
      </p>
      <Button asChild className="h-11 cursor-pointer rounded-lg sm:h-10">
        <Link href={backHref}>Kembali ke daftar fase</Link>
      </Button>
    </div>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { parseBookmarked, useLearningApi } from "./learning-api";

/**
 * Tombol simpan materi di halaman materi (design.md 11: "Simpan materi",
 * bukan "Bookmark" sebagai label utama).
 */
export function BookmarkButton({
  phaseSlug,
  lessonSlug,
}: {
  phaseSlug: string;
  lessonSlug: string;
}) {
  const api = useLearningApi();
  const queryClient = useQueryClient();
  const ref = { phaseSlug, lessonSlug };

  const stateQuery = useQuery(api.bookmarks.stateForLesson.queryOptions(ref));
  const [override, setOverride] = useState<boolean | null>(null);
  const bookmarked =
    override ??
    (stateQuery.data === undefined
      ? false
      : parseBookmarked(stateQuery.data));

  const toggle = useMutation(
    api.bookmarks.toggle.mutationOptions({
      onSuccess: (data) => {
        const next = parseBookmarked(data);
        setOverride(next);
        toast.success(next ? "Materi tersimpan" : "Materi dihapus dari tersimpan");
        void queryClient.invalidateQueries({
          queryKey: api.bookmarks.list.queryOptions().queryKey,
        });
        void queryClient.invalidateQueries({
          queryKey: api.bookmarks.stateForLesson.queryOptions(ref).queryKey,
        });
      },
      onError: () => {
        toast.error("Gagal menyimpan. Coba lagi.");
      },
    }),
  );

  return (
    <Button
      type="button"
      variant="outline"
      disabled={stateQuery.isPending || toggle.isPending}
      aria-pressed={bookmarked}
      onClick={() => toggle.mutate(ref)}
      className="h-11 cursor-pointer rounded-lg border-input px-4 font-sans text-sm shadow-none sm:h-10"
    >
      {bookmarked ? (
        <BookmarkCheck className="size-4" aria-hidden />
      ) : (
        <Bookmark className="size-4" aria-hidden />
      )}
      {bookmarked ? "Tersimpan" : "Simpan materi"}
    </Button>
  );
}

import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import {
  getBookmarkState,
  listBookmarks,
  toggleBookmark,
} from "@/modules/learning/server/bookmarks";

const lessonSlugInput = z.object({
  phaseSlug: z.string().min(1),
  lessonSlug: z.string().min(1),
});

export const bookmarksRouter = createTRPCRouter({
  list: protectedProcedure.query(({ ctx }) =>
    listBookmarks(ctx.auth.user.id),
  ),
  toggle: protectedProcedure
    .input(lessonSlugInput)
    .mutation(({ ctx, input }) =>
      toggleBookmark(ctx.auth.user.id, input.phaseSlug, input.lessonSlug),
    ),
  stateForLesson: protectedProcedure
    .input(lessonSlugInput)
    .query(({ ctx, input }) =>
      getBookmarkState(ctx.auth.user.id, input.phaseSlug, input.lessonSlug),
    ),
});

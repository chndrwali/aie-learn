import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import {
  deleteNote,
  getNoteForLesson,
  listNotes,
  upsertNote,
} from "@/modules/learning/server/notes";

const lessonSlugInput = z.object({
  phaseSlug: z.string().min(1),
  lessonSlug: z.string().min(1),
});

export const notesRouter = createTRPCRouter({
  list: protectedProcedure.query(({ ctx }) => listNotes(ctx.auth.user.id)),
  getForLesson: protectedProcedure
    .input(lessonSlugInput)
    .query(({ ctx, input }) =>
      getNoteForLesson(ctx.auth.user.id, input.phaseSlug, input.lessonSlug),
    ),
  upsert: protectedProcedure
    .input(lessonSlugInput.extend({ body: z.string().max(20000) }))
    .mutation(({ ctx, input }) =>
      upsertNote(
        ctx.auth.user.id,
        input.phaseSlug,
        input.lessonSlug,
        input.body,
      ),
    ),
  delete: protectedProcedure
    .input(lessonSlugInput)
    .mutation(({ ctx, input }) =>
      deleteNote(ctx.auth.user.id, input.phaseSlug, input.lessonSlug),
    ),
});

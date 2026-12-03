import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import {
  listExercises,
  setExerciseChecked,
} from "@/modules/learning/server/exercises";

export const exercisesRouter = createTRPCRouter({
  listForLesson: protectedProcedure
    .input(z.object({ lessonId: z.string().min(1) }))
    .query(({ ctx, input }) =>
      listExercises(ctx.auth.user.id, input.lessonId),
    ),
  setChecked: protectedProcedure
    .input(
      z.object({
        lessonId: z.string().min(1),
        itemKey: z.string().min(1).max(64),
        checked: z.boolean(),
      }),
    )
    .mutation(({ ctx, input }) =>
      setExerciseChecked(
        ctx.auth.user.id,
        input.lessonId,
        input.itemKey,
        input.checked,
      ),
    ),
});

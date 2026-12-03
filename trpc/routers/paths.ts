import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import {
  getLearningPathDetail,
  listLearningPaths,
} from "@/modules/learning/server/paths";

export const pathsRouter = createTRPCRouter({
  list: protectedProcedure.query(({ ctx }) =>
    listLearningPaths(ctx.auth.user.id),
  ),
  detail: protectedProcedure
    .input(z.object({ pathSlug: z.string().min(1).max(100) }))
    .query(({ ctx, input }) =>
      getLearningPathDetail(ctx.auth.user.id, input.pathSlug),
    ),
});

import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import { searchLearning } from "@/modules/learning/server/search";

export const searchRouter = createTRPCRouter({
  query: protectedProcedure
    .input(z.object({ q: z.string().max(200) }))
    .query(({ ctx, input }) => searchLearning(ctx.auth.user.id, input.q)),
});

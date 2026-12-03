import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import { getActivitySummary } from "@/modules/learning/server/activity";

export const activityRouter = createTRPCRouter({
  summary: protectedProcedure.query(({ ctx }) =>
    getActivitySummary(ctx.auth.user.id),
  ),
});

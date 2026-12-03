import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import { exportProfileData } from "@/modules/learning/server/profile";

export const profileRouter = createTRPCRouter({
  exportData: protectedProcedure.query(({ ctx }) =>
    exportProfileData(ctx.auth.user.id),
  ),
});

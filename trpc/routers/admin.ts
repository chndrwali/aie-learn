import { z } from "zod";
import { adminProcedure, createTRPCRouter } from "@/trpc/init";
import {
  getAdminSummary,
  getSyncStatus,
  listAdminPhases,
  listAdminUsers,
  setUserBanned,
  setUserRole,
} from "@/modules/admin/server/admin";

export const adminRouter = createTRPCRouter({
  summary: adminProcedure.query(() => getAdminSummary()),
  syncStatus: adminProcedure.query(() => getSyncStatus()),
  phases: adminProcedure.query(() => listAdminPhases()),
  users: adminProcedure
    .input(
      z.object({
        search: z.string().max(100).default(""),
        page: z.number().int().min(1).default(1),
        pageSize: z.number().int().min(5).max(50).default(20),
      }),
    )
    .query(({ input }) => listAdminUsers(input)),
  setUserRole: adminProcedure
    .input(
      z.object({
        userId: z.string().min(1),
        role: z.enum(["user", "admin"]),
      }),
    )
    .mutation(({ ctx, input }) =>
      setUserRole(ctx.auth.user.id, input.userId, input.role),
    ),
  setUserBanned: adminProcedure
    .input(z.object({ userId: z.string().min(1), banned: z.boolean() }))
    .mutation(({ ctx, input }) =>
      setUserBanned(ctx.auth.user.id, input.userId, input.banned),
    ),
});

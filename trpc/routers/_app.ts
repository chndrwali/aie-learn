import { createTRPCRouter } from "@/trpc/init";
import { landingRouter } from "./landing";
import { catalogRouter } from "./catalog";
import { lessonRouter } from "./lesson";
import { progressRouter } from "./progress";
import { searchRouter } from "./search";
import { notesRouter } from "./notes";
import { bookmarksRouter } from "./bookmarks";
import { adminRouter } from "./admin";
import { exercisesRouter } from "./exercises";
import { activityRouter } from "./activity";
import { profileRouter } from "./profile";
import { pathsRouter } from "./paths";

export const appRouter = createTRPCRouter({
  landing: landingRouter,
  catalog: catalogRouter,
  lesson: lessonRouter,
  progress: progressRouter,
  search: searchRouter,
  notes: notesRouter,
  bookmarks: bookmarksRouter,
  admin: adminRouter,
  exercises: exercisesRouter,
  activity: activityRouter,
  profile: profileRouter,
  paths: pathsRouter,
  // Portfolio Content Administration
  //   userAdmin: userAdminRouter,
  //   projectAdmin: projectAdminRouter,
});
// export type definition of API
export type AppRouter = typeof appRouter;

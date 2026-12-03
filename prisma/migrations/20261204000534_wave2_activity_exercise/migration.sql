-- CreateTable
CREATE TABLE "learning_activity" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT,
    "type" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "learning_activity_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "learning_activity_userId_createdAt_idx" ON "learning_activity"("userId", "createdAt" DESC);
ALTER TABLE "learning_activity" ADD CONSTRAINT "learning_activity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "learning_activity" ADD CONSTRAINT "learning_activity_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "lesson"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- CreateTable
CREATE TABLE "exercise_check" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "itemKey" TEXT NOT NULL,
    "checked" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "exercise_check_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "exercise_check_userId_lessonId_idx" ON "exercise_check"("userId", "lessonId");
CREATE UNIQUE INDEX "exercise_check_userId_lessonId_itemKey_key" ON "exercise_check"("userId", "lessonId", "itemKey");
ALTER TABLE "exercise_check" ADD CONSTRAINT "exercise_check_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "exercise_check" ADD CONSTRAINT "exercise_check_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "lesson"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

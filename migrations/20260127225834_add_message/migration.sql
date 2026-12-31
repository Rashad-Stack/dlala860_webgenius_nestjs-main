/*
  Warnings:

  - You are about to drop the column `focusTime` on the `Achievement` table. All the data in the column will be lost.
  - You are about to drop the column `goal` on the `Achievement` table. All the data in the column will be lost.
  - You are about to drop the column `iconUrl` on the `Achievement` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `Achievement` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `Achievement` table. All the data in the column will be lost.
  - You are about to drop the column `tasks` on the `Achievement` table. All the data in the column will be lost.
  - You are about to drop the column `progressPercent` on the `UserAchievement` table. All the data in the column will be lost.
  - Added the required column `criteria` to the `Achievement` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `Achievement` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "UserAchievement" DROP CONSTRAINT "UserAchievement_achievementId_fkey";

-- DropForeignKey
ALTER TABLE "UserAchievement" DROP CONSTRAINT "UserAchievement_userId_fkey";

-- AlterTable
ALTER TABLE "Achievement" DROP COLUMN "focusTime",
DROP COLUMN "goal",
DROP COLUMN "iconUrl",
DROP COLUMN "isActive",
DROP COLUMN "name",
DROP COLUMN "tasks",
ADD COLUMN     "badge" TEXT,
ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'STUDY',
ADD COLUMN     "criteria" JSONB NOT NULL,
ADD COLUMN     "icon" TEXT,
ADD COLUMN     "points" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "title" TEXT NOT NULL,
ALTER COLUMN "description" DROP NOT NULL;

-- AlterTable
ALTER TABLE "UserAchievement" DROP COLUMN "progressPercent";

-- CreateIndex
CREATE INDEX "Achievement_category_idx" ON "Achievement"("category");

-- CreateIndex
CREATE INDEX "UserAchievement_userId_idx" ON "UserAchievement"("userId");

-- CreateIndex
CREATE INDEX "UserAchievement_achievementId_idx" ON "UserAchievement"("achievementId");

-- AddForeignKey
ALTER TABLE "UserAchievement" ADD CONSTRAINT "UserAchievement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAchievement" ADD CONSTRAINT "UserAchievement_achievementId_fkey" FOREIGN KEY ("achievementId") REFERENCES "Achievement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

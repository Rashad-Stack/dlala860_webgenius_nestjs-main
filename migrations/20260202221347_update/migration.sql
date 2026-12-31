/*
  Warnings:

  - You are about to drop the column `criteria` on the `Achievement` table. All the data in the column will be lost.
  - You are about to drop the column `points` on the `Achievement` table. All the data in the column will be lost.
  - The `category` column on the `Achievement` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "Achievement" DROP COLUMN "criteria",
DROP COLUMN "points",
ADD COLUMN     "goals" INTEGER,
ADD COLUMN     "streakDays" INTEGER,
ADD COLUMN     "tasks" INTEGER,
ADD COLUMN     "totalMinutes" INTEGER,
DROP COLUMN "category",
ADD COLUMN     "category" "RoomType" NOT NULL DEFAULT 'OPEN_STUDY';

-- CreateIndex
CREATE INDEX "Achievement_category_idx" ON "Achievement"("category");

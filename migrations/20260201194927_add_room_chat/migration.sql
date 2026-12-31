-- DropForeignKey
ALTER TABLE "MessageRead" DROP CONSTRAINT "MessageRead_chatId_fkey";

-- DropIndex
DROP INDEX "Message_chatId_idx";

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "roomId" TEXT,
ALTER COLUMN "chatId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "MessageRead" ADD COLUMN     "roomId" TEXT,
ALTER COLUMN "chatId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "Message_chatId_roomId_idx" ON "Message"("chatId", "roomId");

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MessageRead" ADD CONSTRAINT "MessageRead_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "Chat"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MessageRead" ADD CONSTRAINT "MessageRead_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE SET NULL ON UPDATE CASCADE;

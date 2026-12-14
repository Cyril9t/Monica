-- DropForeignKey
ALTER TABLE "PinnedMessage" DROP CONSTRAINT "PinnedMessage_messageId_fkey";

-- AddForeignKey
ALTER TABLE "PinnedMessage" ADD CONSTRAINT "PinnedMessage_conversationId_messageId_fkey" FOREIGN KEY ("conversationId", "messageId") REFERENCES "Message"("conversationId", "id") ON DELETE CASCADE ON UPDATE CASCADE;

/*
  Warnings:

  - The values [ACCEPTED,DECLINED,MISSED] on the enum `CallStatus` will be removed. If these variants are still used in the database, this will fail.
  - A unique constraint covering the columns `[directUserOneId,directUserTwoId]` on the table `Conversation` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[conversationId,id]` on the table `Message` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "CallStatus_new" AS ENUM ('RINGING', 'ACTIVE', 'ENDED', 'CANCELLED');
ALTER TABLE "public"."Call" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Call" ALTER COLUMN "status" TYPE "CallStatus_new" USING ("status"::text::"CallStatus_new");
ALTER TYPE "CallStatus" RENAME TO "CallStatus_old";
ALTER TYPE "CallStatus_new" RENAME TO "CallStatus";
DROP TYPE "public"."CallStatus_old";
ALTER TABLE "Call" ALTER COLUMN "status" SET DEFAULT 'RINGING';
COMMIT;

-- DropIndex
DROP INDEX "Conversation_directUserOneId_directUserTwoId_idx";

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "editedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Call_status_createdAt_idx" ON "Call"("status", "createdAt");

-- CreateIndex
CREATE INDEX "CallParticipant_callId_status_idx" ON "CallParticipant"("callId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Conversation_directUserOneId_directUserTwoId_key" ON "Conversation"("directUserOneId", "directUserTwoId");

-- CreateIndex
CREATE INDEX "ConversationMember_conversationId_userId_idx" ON "ConversationMember"("conversationId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "Message_conversationId_id_key" ON "Message"("conversationId", "id");

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_directUserOneId_fkey" FOREIGN KEY ("directUserOneId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_directUserTwoId_fkey" FOREIGN KEY ("directUserTwoId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Ensure DIRECT conversations have two distinct,
-- canonically ordered participants.
ALTER TABLE "Conversation"
ADD CONSTRAINT "Conversation_direct_pair_shape_check"
CHECK (
    (
        "type" = 'DIRECT'
        AND "directUserOneId" IS NOT NULL
        AND "directUserTwoId" IS NOT NULL
        AND "directUserOneId" <> "directUserTwoId"
        AND "directUserOneId" < "directUserTwoId"
        AND "name" IS NULL
        AND "description" IS NULL
        AND "imageUrl" IS NULL
    )
    OR
    (
        "type" = 'GROUP'
        AND "directUserOneId" IS NULL
        AND "directUserTwoId" IS NULL
        AND "name" IS NOT NULL
        AND LENGTH(TRIM("name")) > 0
    )
);

-- Ensure pinned messages belong to their conversation.
ALTER TABLE "PinnedMessage"
ADD CONSTRAINT "PinnedMessage_same_conversation_fkey"
FOREIGN KEY ("conversationId", "messageId")
REFERENCES "Message" ("conversationId", "id")
ON DELETE CASCADE
ON UPDATE CASCADE;
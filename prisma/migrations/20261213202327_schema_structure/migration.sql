/*
  Warnings:

  - The values [ONGOING] on the enum `CallStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- CreateEnum
CREATE TYPE "CallParticipantStatus" AS ENUM ('INVITED', 'RINGING', 'JOINED', 'DECLINED', 'MISSED', 'LEFT');

-- AlterEnum
BEGIN;
CREATE TYPE "CallStatus_new" AS ENUM ('RINGING', 'ACCEPTED', 'DECLINED', 'MISSED', 'ENDED');
ALTER TABLE "public"."Call" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Call" ALTER COLUMN "status" TYPE "CallStatus_new" USING ("status"::text::"CallStatus_new");
ALTER TYPE "CallStatus" RENAME TO "CallStatus_old";
ALTER TYPE "CallStatus_new" RENAME TO "CallStatus";
DROP TYPE "public"."CallStatus_old";
ALTER TABLE "Call" ALTER COLUMN "status" SET DEFAULT 'RINGING';
COMMIT;

-- DropForeignKey
ALTER TABLE "PinnedMessage" DROP CONSTRAINT "PinnedMessage_messageId_conversationId_fkey";

-- DropForeignKey
ALTER TABLE "PinnedMessage" DROP CONSTRAINT "PinnedMessage_pinnedById_fkey";

-- DropIndex
DROP INDEX "Call_conversationId_createdAt_idx";

-- DropIndex
DROP INDEX "CallHistoryVisibility_userId_hiddenAt_idx";

-- DropIndex
DROP INDEX "CallParticipant_userId_createdAt_idx";

-- DropIndex
DROP INDEX "Conversation_type_updatedAt_idx";

-- DropIndex
DROP INDEX "ConversationMember_conversationId_userId_status_idx";

-- DropIndex
DROP INDEX "ConversationMember_removedById_idx";

-- DropIndex
DROP INDEX "GroupInvite_createdById_idx";

-- DropIndex
DROP INDEX "GroupInvite_expiresAt_idx";

-- DropIndex
DROP INDEX "GroupJoinRequest_conversationId_idx";

-- DropIndex
DROP INDEX "GroupJoinRequest_reviewedById_idx";

-- DropIndex
DROP INDEX "Message_deletedAt_idx";

-- DropIndex
DROP INDEX "Message_id_conversationId_key";

-- DropIndex
DROP INDEX "MessageAttachment_mimeType_idx";

-- DropIndex
DROP INDEX "MessageReceipt_messageId_idx";

-- DropIndex
DROP INDEX "MessageReceipt_userId_readAt_idx";

-- DropIndex
DROP INDEX "User_email_idx";

-- AlterTable
ALTER TABLE "CallParticipant" ADD COLUMN     "status" "CallParticipantStatus" NOT NULL DEFAULT 'INVITED';

-- AlterTable
ALTER TABLE "Conversation" ADD COLUMN     "directUserOneId" UUID,
ADD COLUMN     "directUserTwoId" UUID;

-- CreateIndex
CREATE INDEX "Call_conversationId_idx" ON "Call"("conversationId");

-- CreateIndex
CREATE INDEX "CallHistoryVisibility_userId_idx" ON "CallHistoryVisibility"("userId");

-- CreateIndex
CREATE INDEX "CallParticipant_userId_idx" ON "CallParticipant"("userId");

-- CreateIndex
CREATE INDEX "Conversation_type_idx" ON "Conversation"("type");

-- CreateIndex
CREATE INDEX "Conversation_directUserOneId_directUserTwoId_idx" ON "Conversation"("directUserOneId", "directUserTwoId");

-- CreateIndex
CREATE INDEX "ConversationMember_conversationId_status_idx" ON "ConversationMember"("conversationId", "status");

-- CreateIndex
CREATE INDEX "GroupJoinRequest_conversationId_status_idx" ON "GroupJoinRequest"("conversationId", "status");

-- CreateIndex
CREATE INDEX "MessageReceipt_userId_idx" ON "MessageReceipt"("userId");

-- AddForeignKey
ALTER TABLE "PinnedMessage" ADD CONSTRAINT "PinnedMessage_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "Message"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinnedMessage" ADD CONSTRAINT "PinnedMessage_pinnedById_fkey" FOREIGN KEY ("pinnedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

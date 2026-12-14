-- CreateEnum
CREATE TYPE "MembershipStatus" AS ENUM ('ACTIVE', 'LEFT', 'REMOVED');

-- CreateEnum
CREATE TYPE "JoinRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "MessageType" AS ENUM ('TEXT', 'IMAGE', 'VIDEO', 'AUDIO', 'DOCUMENT');

-- CreateEnum
CREATE TYPE "CallType" AS ENUM ('VOICE', 'VIDEO');

-- CreateEnum
CREATE TYPE "CallStatus" AS ENUM ('RINGING', 'ONGOING', 'ENDED', 'MISSED', 'DECLINED');

-- DropIndex
DROP INDEX "ConversationMember_conversationId_userId_key";

-- AlterTable
ALTER TABLE "Conversation" ADD COLUMN     "createdById" UUID NOT NULL,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "isClosed" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "ConversationMember" ADD COLUMN     "clearedAt" TIMESTAMP(3),
ADD COLUMN     "leftAt" TIMESTAMP(3),
ADD COLUMN     "removedById" UUID,
ADD COLUMN     "status" "MembershipStatus" NOT NULL DEFAULT 'ACTIVE';

-- CreateTable
CREATE TABLE "UserBlock" (
    "id" UUID NOT NULL,
    "blockerId" UUID NOT NULL,
    "blockedId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserBlock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GroupJoinRequest" (
    "id" UUID NOT NULL,
    "conversationId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "status" "JoinRequestStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedById" UUID,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GroupJoinRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GroupInvite" (
    "id" UUID NOT NULL,
    "conversationId" UUID NOT NULL,
    "createdById" UUID NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GroupInvite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Message" (
    "id" UUID NOT NULL,
    "conversationId" UUID NOT NULL,
    "senderId" UUID NOT NULL,
    "type" "MessageType" NOT NULL DEFAULT 'TEXT',
    "content" TEXT,
    "replyToId" UUID,
    "forwardedFromId" UUID,
    "isForwarded" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MessageAttachment" (
    "id" UUID NOT NULL,
    "messageId" UUID NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileName" TEXT,
    "mimeType" TEXT NOT NULL,
    "fileSize" BIGINT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MessageAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MessageReaction" (
    "id" UUID NOT NULL,
    "messageId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "emoji" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MessageReaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MessageReceipt" (
    "id" UUID NOT NULL,
    "messageId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "deliveredAt" TIMESTAMP(3),
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MessageReceipt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PinnedMessage" (
    "id" UUID NOT NULL,
    "conversationId" UUID NOT NULL,
    "messageId" UUID NOT NULL,
    "pinnedById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PinnedMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PushSubscription" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PushSubscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Call" (
    "id" UUID NOT NULL,
    "conversationId" UUID NOT NULL,
    "initiatedById" UUID NOT NULL,
    "type" "CallType" NOT NULL,
    "status" "CallStatus" NOT NULL DEFAULT 'RINGING',
    "startedAt" TIMESTAMP(3),
    "endedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Call_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CallParticipant" (
    "id" UUID NOT NULL,
    "callId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "joinedAt" TIMESTAMP(3),
    "leftAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CallParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CallHistoryVisibility" (
    "id" UUID NOT NULL,
    "callId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "hiddenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CallHistoryVisibility_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserBlock_blockedId_idx" ON "UserBlock"("blockedId");

-- CreateIndex
CREATE UNIQUE INDEX "UserBlock_blockerId_blockedId_key" ON "UserBlock"("blockerId", "blockedId");

-- CreateIndex
CREATE INDEX "GroupJoinRequest_conversationId_idx" ON "GroupJoinRequest"("conversationId");

-- CreateIndex
CREATE INDEX "GroupJoinRequest_userId_idx" ON "GroupJoinRequest"("userId");

-- CreateIndex
CREATE INDEX "GroupJoinRequest_reviewedById_idx" ON "GroupJoinRequest"("reviewedById");

-- CreateIndex
CREATE UNIQUE INDEX "GroupInvite_tokenHash_key" ON "GroupInvite"("tokenHash");

-- CreateIndex
CREATE INDEX "GroupInvite_conversationId_idx" ON "GroupInvite"("conversationId");

-- CreateIndex
CREATE INDEX "GroupInvite_createdById_idx" ON "GroupInvite"("createdById");

-- CreateIndex
CREATE INDEX "GroupInvite_expiresAt_idx" ON "GroupInvite"("expiresAt");

-- CreateIndex
CREATE INDEX "Message_conversationId_createdAt_idx" ON "Message"("conversationId", "createdAt");

-- CreateIndex
CREATE INDEX "Message_senderId_idx" ON "Message"("senderId");

-- CreateIndex
CREATE INDEX "Message_replyToId_idx" ON "Message"("replyToId");

-- CreateIndex
CREATE INDEX "Message_forwardedFromId_idx" ON "Message"("forwardedFromId");

-- CreateIndex
CREATE INDEX "Message_deletedAt_idx" ON "Message"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Message_id_conversationId_key" ON "Message"("id", "conversationId");

-- CreateIndex
CREATE INDEX "MessageAttachment_messageId_idx" ON "MessageAttachment"("messageId");

-- CreateIndex
CREATE INDEX "MessageAttachment_mimeType_idx" ON "MessageAttachment"("mimeType");

-- CreateIndex
CREATE INDEX "MessageReaction_userId_idx" ON "MessageReaction"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "MessageReaction_messageId_userId_key" ON "MessageReaction"("messageId", "userId");

-- CreateIndex
CREATE INDEX "MessageReceipt_userId_readAt_idx" ON "MessageReceipt"("userId", "readAt");

-- CreateIndex
CREATE INDEX "MessageReceipt_messageId_idx" ON "MessageReceipt"("messageId");

-- CreateIndex
CREATE UNIQUE INDEX "MessageReceipt_messageId_userId_key" ON "MessageReceipt"("messageId", "userId");

-- CreateIndex
CREATE INDEX "PinnedMessage_pinnedById_idx" ON "PinnedMessage"("pinnedById");

-- CreateIndex
CREATE UNIQUE INDEX "PinnedMessage_conversationId_messageId_key" ON "PinnedMessage"("conversationId", "messageId");

-- CreateIndex
CREATE UNIQUE INDEX "PushSubscription_endpoint_key" ON "PushSubscription"("endpoint");

-- CreateIndex
CREATE INDEX "PushSubscription_userId_idx" ON "PushSubscription"("userId");

-- CreateIndex
CREATE INDEX "Call_conversationId_createdAt_idx" ON "Call"("conversationId", "createdAt");

-- CreateIndex
CREATE INDEX "Call_initiatedById_idx" ON "Call"("initiatedById");

-- CreateIndex
CREATE INDEX "CallParticipant_userId_createdAt_idx" ON "CallParticipant"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "CallParticipant_callId_userId_key" ON "CallParticipant"("callId", "userId");

-- CreateIndex
CREATE INDEX "CallHistoryVisibility_userId_hiddenAt_idx" ON "CallHistoryVisibility"("userId", "hiddenAt");

-- CreateIndex
CREATE UNIQUE INDEX "CallHistoryVisibility_callId_userId_key" ON "CallHistoryVisibility"("callId", "userId");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "Conversation_createdById_idx" ON "Conversation"("createdById");

-- CreateIndex
CREATE INDEX "Conversation_type_updatedAt_idx" ON "Conversation"("type", "updatedAt");

-- CreateIndex
CREATE INDEX "ConversationMember_removedById_idx" ON "ConversationMember"("removedById");

-- CreateIndex
CREATE INDEX "ConversationMember_conversationId_userId_status_idx" ON "ConversationMember"("conversationId", "userId", "status");

-- AddForeignKey
ALTER TABLE "UserBlock" ADD CONSTRAINT "UserBlock_blockerId_fkey" FOREIGN KEY ("blockerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserBlock" ADD CONSTRAINT "UserBlock_blockedId_fkey" FOREIGN KEY ("blockedId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConversationMember" ADD CONSTRAINT "ConversationMember_removedById_fkey" FOREIGN KEY ("removedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupJoinRequest" ADD CONSTRAINT "GroupJoinRequest_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupJoinRequest" ADD CONSTRAINT "GroupJoinRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupJoinRequest" ADD CONSTRAINT "GroupJoinRequest_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupInvite" ADD CONSTRAINT "GroupInvite_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupInvite" ADD CONSTRAINT "GroupInvite_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_replyToId_fkey" FOREIGN KEY ("replyToId") REFERENCES "Message"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_forwardedFromId_fkey" FOREIGN KEY ("forwardedFromId") REFERENCES "Message"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MessageAttachment" ADD CONSTRAINT "MessageAttachment_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "Message"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MessageReaction" ADD CONSTRAINT "MessageReaction_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "Message"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MessageReaction" ADD CONSTRAINT "MessageReaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MessageReceipt" ADD CONSTRAINT "MessageReceipt_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "Message"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MessageReceipt" ADD CONSTRAINT "MessageReceipt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinnedMessage" ADD CONSTRAINT "PinnedMessage_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinnedMessage" ADD CONSTRAINT "PinnedMessage_messageId_conversationId_fkey" FOREIGN KEY ("messageId", "conversationId") REFERENCES "Message"("id", "conversationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinnedMessage" ADD CONSTRAINT "PinnedMessage_pinnedById_fkey" FOREIGN KEY ("pinnedById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PushSubscription" ADD CONSTRAINT "PushSubscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Call" ADD CONSTRAINT "Call_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Call" ADD CONSTRAINT "Call_initiatedById_fkey" FOREIGN KEY ("initiatedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallParticipant" ADD CONSTRAINT "CallParticipant_callId_fkey" FOREIGN KEY ("callId") REFERENCES "Call"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallParticipant" ADD CONSTRAINT "CallParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallHistoryVisibility" ADD CONSTRAINT "CallHistoryVisibility_callId_fkey" FOREIGN KEY ("callId") REFERENCES "Call"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallHistoryVisibility" ADD CONSTRAINT "CallHistoryVisibility_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- PostgreSQL-only integrity rules that Prisma cannot represent.
CREATE UNIQUE INDEX "ConversationMember_one_active_per_user_idx"
    ON "ConversationMember" ("conversationId", "userId")
    WHERE "status" = 'ACTIVE';

CREATE UNIQUE INDEX "GroupJoinRequest_one_pending_idx"
    ON "GroupJoinRequest" ("conversationId", "userId")
    WHERE "status" = 'PENDING';

ALTER TABLE "UserBlock"
    ADD CONSTRAINT "UserBlock_no_self_block_check" CHECK ("blockerId" <> "blockedId");

ALTER TABLE "MessageReceipt"
    ADD CONSTRAINT "MessageReceipt_read_requires_delivery_check"
    CHECK ("readAt" IS NULL OR "deliveredAt" IS NOT NULL);

ALTER TABLE "Conversation"
    ADD CONSTRAINT "Conversation_group_requires_name_check"
    CHECK ("type" <> 'GROUP' OR length(trim("name")) > 0),
    ADD CONSTRAINT "Conversation_direct_metadata_unused_check"
    CHECK ("type" <> 'DIRECT' OR ("name" IS NULL AND "description" IS NULL AND "imageUrl" IS NULL));

CREATE INDEX "Message_content_fts_idx"
    ON "Message" USING GIN (to_tsvector('english', coalesce("content", '')))
    WHERE "deletedAt" IS NULL;

-- Direct chats must commit with exactly two active members, and the pair is unique
-- independent of insertion order. The deferred trigger allows a conversation and its
-- two membership rows to be created in one transaction.
CREATE FUNCTION enforce_direct_conversation_members() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    target_id UUID;
    target_type "ConversationType";
    active_count INTEGER;
    pair_ids UUID[];
BEGIN
    IF TG_TABLE_NAME = 'Conversation' THEN
        target_id := COALESCE(NEW."id", OLD."id");
    ELSE
        target_id := COALESCE(NEW."conversationId", OLD."conversationId");
    END IF;

    SELECT "type" INTO target_type FROM "Conversation" WHERE "id" = target_id;
    IF NOT FOUND OR target_type <> 'DIRECT' THEN
        RETURN NULL;
    END IF;

    SELECT count(*), array_agg("userId" ORDER BY "userId")
      INTO active_count, pair_ids
      FROM "ConversationMember"
     WHERE "conversationId" = target_id AND "status" = 'ACTIVE';

    IF active_count <> 2 THEN
        RAISE EXCEPTION 'DIRECT conversation % must have exactly two active members (found %)', target_id, active_count
            USING ERRCODE = 'check_violation';
    END IF;

    -- Serialize checks for this pair so concurrent creations cannot race past the check.
    PERFORM pg_advisory_xact_lock(hashtextextended(pair_ids[1]::text || ':' || pair_ids[2]::text, 0));
    IF EXISTS (
        SELECT 1
          FROM "Conversation" c
         WHERE c."type" = 'DIRECT' AND c."id" <> target_id
           AND (SELECT array_agg(cm."userId" ORDER BY cm."userId")
                  FROM "ConversationMember" cm
                 WHERE cm."conversationId" = c."id" AND cm."status" = 'ACTIVE') = pair_ids
    ) THEN
        RAISE EXCEPTION 'A DIRECT conversation already exists for this user pair'
            USING ERRCODE = 'unique_violation';
    END IF;
    RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER "Conversation_direct_members_integrity"
AFTER INSERT OR UPDATE OR DELETE ON "Conversation"
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION enforce_direct_conversation_members();
CREATE CONSTRAINT TRIGGER "ConversationMember_direct_members_integrity"
AFTER INSERT OR UPDATE OR DELETE ON "ConversationMember"
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION enforce_direct_conversation_members();

-- Reject messages in closed groups and direct chats where either participant has blocked
-- the other. These checks run in the database as well as in the API transaction.
CREATE FUNCTION guard_message_insert() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    ctype "ConversationType";
    closed BOOLEAN;
BEGIN
    SELECT "type", "isClosed" INTO ctype, closed FROM "Conversation" WHERE "id" = NEW."conversationId";
    IF NOT FOUND THEN RAISE EXCEPTION 'Conversation does not exist'; END IF;
    IF NOT EXISTS (SELECT 1 FROM "ConversationMember" WHERE "conversationId" = NEW."conversationId" AND "userId" = NEW."senderId" AND "status" = 'ACTIVE') THEN
        RAISE EXCEPTION 'Sender must be an active conversation member' USING ERRCODE = 'check_violation';
    END IF;
    IF ctype = 'GROUP' AND closed THEN
        RAISE EXCEPTION 'Closed groups do not accept messages' USING ERRCODE = 'check_violation';
    END IF;
    IF ctype = 'DIRECT' AND EXISTS (
        SELECT 1 FROM "UserBlock" b
        JOIN "ConversationMember" m ON m."conversationId" = NEW."conversationId" AND m."status" = 'ACTIVE'
        WHERE (b."blockerId" = NEW."senderId" AND b."blockedId" = m."userId")
           OR (b."blockedId" = NEW."senderId" AND b."blockerId" = m."userId")
    ) THEN
        RAISE EXCEPTION 'Direct messaging is blocked between these users' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW."forwardedFromId" IS NOT NULL AND EXISTS (SELECT 1 FROM "Message" WHERE "id" = NEW."forwardedFromId" AND "deletedAt" IS NOT NULL) THEN
        RAISE EXCEPTION 'Deleted messages cannot be forwarded' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER "Message_insert_guard" BEFORE INSERT ON "Message"
FOR EACH ROW EXECUTE FUNCTION guard_message_insert();

CREATE FUNCTION guard_attachment_insert() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM "Message" m JOIN "Conversation" c ON c."id" = m."conversationId"
         WHERE m."id" = NEW."messageId" AND c."type" = 'GROUP' AND c."isClosed"
    ) THEN
        RAISE EXCEPTION 'Closed groups do not accept attachments' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER "MessageAttachment_insert_guard" BEFORE INSERT ON "MessageAttachment"
FOR EACH ROW EXECUTE FUNCTION guard_attachment_insert();

CREATE FUNCTION guard_call_insert() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE ctype "ConversationType";
BEGIN
    SELECT "type" INTO ctype FROM "Conversation" WHERE "id" = NEW."conversationId";
    IF NOT EXISTS (SELECT 1 FROM "ConversationMember" WHERE "conversationId" = NEW."conversationId" AND "userId" = NEW."initiatedById" AND "status" = 'ACTIVE') THEN
        RAISE EXCEPTION 'Call initiator must be an active conversation member' USING ERRCODE = 'check_violation';
    END IF;
    IF ctype = 'DIRECT' AND EXISTS (
        SELECT 1 FROM "UserBlock" b
        JOIN "ConversationMember" m ON m."conversationId" = NEW."conversationId" AND m."status" = 'ACTIVE'
        WHERE (b."blockerId" = NEW."initiatedById" AND b."blockedId" = m."userId")
           OR (b."blockedId" = NEW."initiatedById" AND b."blockerId" = m."userId")
    ) THEN
        RAISE EXCEPTION 'Direct calls are blocked between these users' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER "Call_insert_guard" BEFORE INSERT ON "Call"
FOR EACH ROW EXECUTE FUNCTION guard_call_insert();

CREATE FUNCTION guard_call_participant_insert() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM "Call" c JOIN "ConversationMember" m
          ON m."conversationId" = c."conversationId" AND m."userId" = NEW."userId" AND m."status" = 'ACTIVE'
         WHERE c."id" = NEW."callId"
    ) THEN
        RAISE EXCEPTION 'Call participant must be an active conversation member' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER "CallParticipant_insert_guard" BEFORE INSERT ON "CallParticipant"
FOR EACH ROW EXECUTE FUNCTION guard_call_participant_insert();

CREATE FUNCTION close_group_without_admin() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE target_id UUID;
BEGIN
    target_id := COALESCE(NEW."conversationId", OLD."conversationId");
    UPDATE "Conversation" c SET "isClosed" = true
     WHERE c."id" = target_id AND c."type" = 'GROUP'
       AND NOT EXISTS (SELECT 1 FROM "ConversationMember" m WHERE m."conversationId" = target_id AND m."status" = 'ACTIVE' AND m."role" = 'ADMIN');
    RETURN NULL;
END;
$$;
CREATE TRIGGER "ConversationMember_close_without_admin"
AFTER UPDATE OF "status", "role" OR DELETE ON "ConversationMember"
FOR EACH ROW EXECUTE FUNCTION close_group_without_admin();

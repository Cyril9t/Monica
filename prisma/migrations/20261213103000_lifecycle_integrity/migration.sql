-- Group join requests require an open group and a user who is neither active nor removed.
CREATE FUNCTION guard_group_join_request() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE group_type "ConversationType";
DECLARE is_closed BOOLEAN;
BEGIN
    SELECT "type", "isClosed" INTO group_type, is_closed
      FROM "Conversation" WHERE "id" = NEW."conversationId";
    IF group_type IS DISTINCT FROM 'GROUP' OR is_closed THEN
        RAISE EXCEPTION 'Join requests are only accepted by open groups' USING ERRCODE = 'check_violation';
    END IF;
    IF EXISTS (SELECT 1 FROM "ConversationMember" WHERE "conversationId" = NEW."conversationId" AND "userId" = NEW."userId" AND "status" = 'ACTIVE') THEN
        RAISE EXCEPTION 'Active members cannot request to join' USING ERRCODE = 'check_violation';
    END IF;
    IF EXISTS (SELECT 1 FROM "ConversationMember" WHERE "conversationId" = NEW."conversationId" AND "userId" = NEW."userId" AND "status" = 'REMOVED') THEN
        RAISE EXCEPTION 'Removed users cannot request to rejoin' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER "GroupJoinRequest_insert_guard" BEFORE INSERT ON "GroupJoinRequest"
FOR EACH ROW EXECUTE FUNCTION guard_group_join_request();

-- Only an active group admin can create an invite.
CREATE FUNCTION guard_group_invite_insert() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM "Conversation" c JOIN "ConversationMember" m ON m."conversationId" = c."id"
         WHERE c."id" = NEW."conversationId" AND c."type" = 'GROUP' AND NOT c."isClosed"
           AND m."userId" = NEW."createdById" AND m."status" = 'ACTIVE' AND m."role" = 'ADMIN'
    ) THEN
        RAISE EXCEPTION 'Only an active admin of an open group can create an invite' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER "GroupInvite_insert_guard" BEFORE INSERT ON "GroupInvite"
FOR EACH ROW EXECUTE FUNCTION guard_group_invite_insert();

-- Group creator's first membership must be an ADMIN, verified at transaction end so
-- creation of the conversation and its first member can happen atomically.
CREATE FUNCTION enforce_group_creator_admin() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE target_id UUID;
DECLARE group_type "ConversationType";
DECLARE creator_id UUID;
BEGIN
    IF TG_TABLE_NAME = 'Conversation' THEN
        target_id := COALESCE(NEW."id", OLD."id");
    ELSE
        target_id := COALESCE(NEW."conversationId", OLD."conversationId");
    END IF;
    SELECT "type", "createdById" INTO group_type, creator_id FROM "Conversation" WHERE "id" = target_id;
    IF NOT FOUND OR group_type <> 'GROUP' THEN RETURN NULL; END IF;
    IF NOT EXISTS (
        SELECT 1 FROM "ConversationMember"
         WHERE "conversationId" = target_id AND "userId" = creator_id AND "role" = 'ADMIN'
    ) THEN
        RAISE EXCEPTION 'The group creator must be its first admin' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NULL;
END;
$$;
CREATE CONSTRAINT TRIGGER "Conversation_group_creator_admin_integrity"
AFTER INSERT ON "Conversation" DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION enforce_group_creator_admin();
CREATE CONSTRAINT TRIGGER "ConversationMember_group_creator_admin_integrity"
AFTER INSERT OR UPDATE OR DELETE ON "ConversationMember" DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION enforce_group_creator_admin();

-- Hiding a soft-deleted message as pinned is automatic and atomic with deletion.
CREATE FUNCTION remove_pin_on_message_delete() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF OLD."deletedAt" IS NULL AND NEW."deletedAt" IS NOT NULL THEN
        DELETE FROM "PinnedMessage" WHERE "messageId" = NEW."id";
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER "Message_remove_pins_on_soft_delete"
AFTER UPDATE OF "deletedAt" ON "Message"
FOR EACH ROW EXECUTE FUNCTION remove_pin_on_message_delete();

ALTER TABLE "Call" ADD CONSTRAINT "Call_time_order_check"
    CHECK ("startedAt" IS NULL OR "endedAt" IS NULL OR "endedAt" >= "startedAt");
ALTER TABLE "CallParticipant" ADD CONSTRAINT "CallParticipant_time_order_check"
    CHECK ("joinedAt" IS NULL OR "leftAt" IS NULL OR "leftAt" >= "joinedAt");

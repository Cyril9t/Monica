-- Rejoining after an admin-added return should restore the ability to request again
-- if the user later leaves voluntarily. Only their latest membership status matters.
CREATE OR REPLACE FUNCTION guard_group_join_request() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE group_type "ConversationType";
DECLARE is_closed BOOLEAN;
DECLARE latest_membership "MembershipStatus";
BEGIN
    SELECT "type", "isClosed" INTO group_type, is_closed
      FROM "Conversation" WHERE "id" = NEW."conversationId";
    IF group_type IS DISTINCT FROM 'GROUP' OR is_closed THEN
        RAISE EXCEPTION 'Join requests are only accepted by open groups' USING ERRCODE = 'check_violation';
    END IF;
    SELECT "status" INTO latest_membership FROM "ConversationMember"
     WHERE "conversationId" = NEW."conversationId" AND "userId" = NEW."userId"
     ORDER BY "joinedAt" DESC, "id" DESC LIMIT 1;
    IF latest_membership = 'ACTIVE' THEN
        RAISE EXCEPTION 'Active members cannot request to join' USING ERRCODE = 'check_violation';
    END IF;
    IF latest_membership = 'REMOVED' THEN
        RAISE EXCEPTION 'Removed users cannot request to rejoin' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;

CREATE FUNCTION guard_pinned_message_insert() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM "Message" WHERE "id" = NEW."messageId" AND "deletedAt" IS NOT NULL) THEN
        RAISE EXCEPTION 'Deleted messages cannot be pinned' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER "PinnedMessage_insert_guard" BEFORE INSERT ON "PinnedMessage"
FOR EACH ROW EXECUTE FUNCTION guard_pinned_message_insert();

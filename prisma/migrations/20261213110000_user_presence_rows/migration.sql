-- Ensure every account has its own presence state, including accounts that predate
-- this trigger. The Prisma relation stays optional to permit nested account creation
-- workflows, while PostgreSQL guarantees the persisted row.
INSERT INTO "UserPresence" ("id", "userId", "status", "updatedAt")
SELECT gen_random_uuid(), u."id", 'OFFLINE', CURRENT_TIMESTAMP
  FROM "User" u
 WHERE NOT EXISTS (SELECT 1 FROM "UserPresence" p WHERE p."userId" = u."id");

CREATE FUNCTION create_user_presence() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO "UserPresence" ("id", "userId", "status", "updatedAt")
    VALUES (gen_random_uuid(), NEW."id", 'OFFLINE', CURRENT_TIMESTAMP)
    ON CONFLICT ("userId") DO NOTHING;
    RETURN NEW;
END;
$$;
CREATE TRIGGER "User_create_presence"
AFTER INSERT ON "User" FOR EACH ROW EXECUTE FUNCTION create_user_presence();

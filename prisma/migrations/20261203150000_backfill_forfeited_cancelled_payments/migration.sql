-- Data migration: a paid registration cancelled without refund keeps the fee.
-- Older cancellations (kick, dissolve, ban, late unregistration) left it as PAID;
-- record those kept fees as FORFEITED ("Non remboursé"), like new cancellations.
-- Totals are unchanged: revenue already counts PAID + REFUNDED + FORFEITED.

-- 1. Latest PAID payment of each cancelled-but-PAID registration.
UPDATE "payment" AS p
SET "status" = 'FORFEITED', "updatedAt" = CURRENT_TIMESTAMP
FROM "tournament_registration" AS r
WHERE p."registrationId" = r."id"
  AND r."status" = 'CANCELLED'
  AND r."paymentStatus" = 'PAID'
  AND p."status" = 'PAID'
  AND p."id" = (
    SELECT p2."id"
    FROM "payment" AS p2
    WHERE p2."registrationId" = r."id"
    ORDER BY p2."createdAt" DESC
    LIMIT 1
  );

-- 2. The registrations themselves.
UPDATE "tournament_registration"
SET "paymentStatus" = 'FORFEITED'
WHERE "status" = 'CANCELLED'
  AND "paymentStatus" = 'PAID';

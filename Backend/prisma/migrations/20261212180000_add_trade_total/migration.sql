-- AlterTable
ALTER TABLE "Trade" ADD COLUMN "total" DECIMAL(14,2);

-- Fill in the total for trades that already exist
UPDATE "Trade" SET "total" = ROUND("unitPrice" * "shares", 2);

-- AlterTable
ALTER TABLE "Trade" ALTER COLUMN "total" SET NOT NULL;

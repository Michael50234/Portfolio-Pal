-- CreateEnum
CREATE TYPE "CashTransferType" AS ENUM ('DEPOSIT', 'WITHDRAWAL');

-- AlterTable
-- Transfers made before this were all deposits
ALTER TABLE "CashTransfer" ADD COLUMN     "transferType" "CashTransferType" NOT NULL DEFAULT 'DEPOSIT';
ALTER TABLE "CashTransfer" ALTER COLUMN "transferType" DROP DEFAULT;

-- DropForeignKey
ALTER TABLE "Trade" DROP CONSTRAINT "Trade_userId_fkey";

-- DropForeignKey
ALTER TABLE "WatchListItem" DROP CONSTRAINT "WatchListItem_userId_fkey";

-- DropForeignKey
ALTER TABLE "Snapshot" DROP CONSTRAINT "Snapshot_userId_fkey";

-- DropForeignKey
ALTER TABLE "CashTransfer" DROP CONSTRAINT "CashTransfer_userId_fkey";

-- DropIndex
DROP INDEX "Trade_userId_date_idx";

-- DropIndex
DROP INDEX "Trade_userId_ticker_idx";

-- DropIndex
DROP INDEX "CashTransfer_userId_date_idx";

-- AlterTable
ALTER TABLE "Trade" DROP COLUMN "date",
DROP COLUMN "userId",
ADD COLUMN     "profileId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "WatchListItem" DROP CONSTRAINT "WatchListItem_pkey",
DROP COLUMN "userId",
ADD COLUMN     "profileId" TEXT NOT NULL,
ADD CONSTRAINT "WatchListItem_pkey" PRIMARY KEY ("profileId", "ticker");

-- AlterTable
ALTER TABLE "Snapshot" DROP CONSTRAINT "Snapshot_pkey",
DROP COLUMN "userId",
ADD COLUMN     "profileId" TEXT NOT NULL,
ADD CONSTRAINT "Snapshot_pkey" PRIMARY KEY ("profileId", "date");

-- AlterTable
ALTER TABLE "CashTransfer" DROP COLUMN "date",
DROP COLUMN "transferType",
DROP COLUMN "userId",
ADD COLUMN     "profileId" TEXT NOT NULL;

-- DropEnum
DROP TYPE "CashTransferType";

-- CreateTable
CREATE TABLE "Profile" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Profile_userId_name_key" ON "Profile"("userId", "name");

-- CreateIndex
CREATE INDEX "Trade_profileId_createdAt_idx" ON "Trade"("profileId", "createdAt");

-- CreateIndex
CREATE INDEX "Trade_profileId_ticker_idx" ON "Trade"("profileId", "ticker");

-- CreateIndex
CREATE INDEX "CashTransfer_profileId_createdAt_idx" ON "CashTransfer"("profileId", "createdAt");

-- AddForeignKey
ALTER TABLE "Profile" ADD CONSTRAINT "Profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trade" ADD CONSTRAINT "Trade_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WatchListItem" ADD CONSTRAINT "WatchListItem_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Snapshot" ADD CONSTRAINT "Snapshot_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CashTransfer" ADD CONSTRAINT "CashTransfer_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;


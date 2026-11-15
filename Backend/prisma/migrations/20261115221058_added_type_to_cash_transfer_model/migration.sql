/*
  Warnings:

  - Added the required column `transferType` to the `CashTransfer` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "CashTransferType" AS ENUM ('DEPOSIT', 'WITHDRAWAL');

-- AlterTable
ALTER TABLE "CashTransfer" ADD COLUMN     "transferType" "CashTransferType" NOT NULL;

-- CreateIndex
CREATE INDEX "Trade_userId_ticker_idx" ON "Trade"("userId", "ticker");

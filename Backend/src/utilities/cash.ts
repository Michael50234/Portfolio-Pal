import prisma from "../prismaClient"
import { Prisma } from "../generated/prisma/client";
import { AppError } from "./error";

// Returns cash balance of a profile: deposits - buys + sells
// Uses Decimal arithmetic so money doesn't pick up floating point error
// Pass tx to read inside a transaction
export const getCashBalance = async (profileId: string, db: Prisma.TransactionClient = prisma) => {
    let cashBalance = new Prisma.Decimal(0);

    try {
        const trades = await db.trade.findMany({
            where: {
                profileId
            }
        });

        const cashTransfers = await db.cashTransfer.findMany({
            where: {
                profileId
            }
        });

        for(const trade of trades) {
            switch(trade.tradeType) {
                case "BUY":
                    cashBalance = cashBalance.minus(trade.total);
                    break;
                case "SELL":
                    cashBalance = cashBalance.plus(trade.total);
                    break;
            }
        }

        for(const cashTransfer of cashTransfers) {
            cashBalance = cashBalance.plus(cashTransfer.amount);
        }

        return cashBalance;
    } catch(error) {
        throw new AppError(500, "Failed to calculate cash balance");
    }
}

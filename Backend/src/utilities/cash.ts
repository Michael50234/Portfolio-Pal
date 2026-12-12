import prisma from "../prismaClient"
import { AppError } from "./error";

// Returns cash balance of user
export const getCashBalance = async (userId: string) => {
    let cashBalance = 0;
    try {
        const trades = await prisma.trade.findMany({
            where: {
                userId
            }
        });

        const cashTransfers = await prisma.cashTransfer.findMany({
            where: {
                userId
            }
        });

        for(const trade of trades) {
            const tradeValue = Number(trade.unitPrice) * Number(trade.shares);

            switch(trade.tradeType) {
                case "BUY":
                    cashBalance -= tradeValue;
                    break;
                case "SELL":
                    cashBalance += tradeValue;
                    break;
            }
        }

        for(const cashTransfer of cashTransfers) {
            const amount = Number(cashTransfer.amount);

            switch(cashTransfer.transferType) {
                case "DEPOSIT":
                    cashBalance += amount;
                    break;
                case "WITHDRAWAL":
                    cashBalance -= amount;
                    break;
            }
        }

        return cashBalance;
    } catch(error) {
        throw new AppError(500, "Failed to calculate cash balance");
    }
}
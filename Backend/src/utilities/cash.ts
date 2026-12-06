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
                case "SELL":
                    cashBalance += tradeValue;
            }
        }

        for(const cashTransfer of cashTransfers) {
            const amount = Number(cashTransfer.amount);

            switch(cashTransfer.transferType) {
                case "DEPOSIT":
                    cashBalance += amount;
                case "WITHDRAWAL":
                    cashBalance -= amount;
            }
        }

        return cashBalance;
    } catch(error) {
        throw new AppError(500, "Failed to calculate cash balance");
    }
}
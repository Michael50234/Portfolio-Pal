import prisma from "../prismaClient";
import { AppError } from "./error";
import { getStockSnapshots } from "./stocks";
import { getCashBalance } from "./cash";
import { number } from "zod";

// Returns the shares of all stocks the user owns
export const getStockShares = async (userId: string) => {
    try {
        const trades = await prisma.trade.findMany({
            where: {
                userId: userId
            }
        });
    
        const shares: Record<string, number> = {};
    
        for(const trade of trades) {
            const tradeShares = Number(trade.shares);
            const ticker = trade.ticker;
            switch (trade.tradeType) {
                case "BUY":
                    if(shares[ticker]) {
                        shares[trade.ticker] = tradeShares + shares[ticker];
                    } else {
                        shares[trade.ticker] = tradeShares;
                    }
                    break;
                case "SELL":
                    if(shares[ticker]) {
                        shares[trade.ticker] = shares[ticker] - tradeShares;
                    } else {
                        shares[trade.ticker] = -tradeShares;
                    }
                    break;  
            }
        }

        for (const [ticker, stockShares] of Object.entries(shares)) {
            if (stockShares <= 0) {
                delete shares[ticker];
            }
        }

        return shares;
    } catch(error) {
        throw new AppError(500, "Failed to get shares for owned stocks");
    }
}

// current portfolio value = (stock value + cash on hand) - (cash deposited - cash withdrawn)
export const getPortfolioValue = async (userId: string) => {
    const shares = await getStockShares(userId);
    const tickers = Object.keys(shares);
    const snapshots = await getStockSnapshots(tickers);

    let currentStockValue = 0

    for(const [ticker, stockShares] of Object.entries(shares)) {
        const snapshot = snapshots[ticker]

        if(!snapshot?.price) {
            throw new AppError(500, `No price available for ${ticker}`)
        }

        currentStockValue += stockShares * snapshot?.price;
    }

    let cashBalance = await getCashBalance(userId)

    return currentStockValue + cashBalance;
}

export const getDailyPortfolioGainLoss = async (userId: string) => {
    const portfolioValue = await getPortfolioValue(userId);

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    try {
        const prevDaySnapshot = await prisma.snapshot.findFirst({
            where: {
                userId,
                date: yesterday
            },
        });
    
        // 0 is for new user
        const prevDayBalance = prevDaySnapshot ? Number(prevDaySnapshot.totalValue) : 0;

        const cashTransfersToday = await prisma.cashTransfer.findMany({
            where: {
                userId,
                date: today
            }
        })
        
        let netCashTransfersToday = 0;

        for(const cashTransfer of cashTransfersToday) {
            const amount = Number(cashTransfer.amount);
            switch(cashTransfer.transferType) {
                case "DEPOSIT":
                    netCashTransfersToday += amount;
                    break;
                case "WITHDRAWAL":
                    netCashTransfersToday -= amount;
                    break;
            }
        }

        const dailyGainLoss = portfolioValue - prevDayBalance - netCashTransfersToday;
        const dailyGainLossPct = dailyGainLoss / prevDayBalance;

        return {
            dailyGainLoss,
            dailyGainLossPct
        };
    } catch(error) {
        throw new AppError(500, "Failed to calculate daily portfolio gain/loss")
    }


}
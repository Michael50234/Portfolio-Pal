import prisma from "../prismaClient";
import { AppError } from "./error";
import { getStockSnapshots } from "./stocks";
import { getCashBalance } from "./cash";
import { number } from "zod";

// Returns the shares of all stocks the profile holds
export const getStockShares = async (profileId: string) => {
    try {
        const trades = await prisma.trade.findMany({
            where: {
                profileId: profileId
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
            // Shares have at most 4 decimals, so round off floating point error like 0.1 + 0.2 - 0.3
            const roundedShares = Math.round(stockShares * 10000) / 10000;

            if (roundedShares <= 0) {
                delete shares[ticker];
            } else {
                shares[ticker] = roundedShares;
            }
        }

        return shares;
    } catch(error) {
        throw new AppError(500, "Failed to get shares for owned stocks");
    }
}

// Returns the average price paid per share for each stock the profile holds
// Only counts shares the profile still owns, so trades must go from oldest to newest
export const getAverageCosts = async (profileId: string) => {
    try {
        const trades = await prisma.trade.findMany({
            where: {
                profileId: profileId
            },
            orderBy: {
                createdAt: "asc"
            }
        });

        const shares: Record<string, number> = {};
        const costs: Record<string, number> = {};

        for(const trade of trades) {
            const ticker = trade.ticker;
            const tradeShares = Number(trade.shares);
            const sharesOwned = shares[ticker] ?? 0;
            const currentCost = costs[ticker] ?? 0;

            if(trade.tradeType === "BUY") {
                shares[ticker] = sharesOwned + tradeShares;
                costs[ticker] = currentCost + Number(trade.total);
            } else {
                // Remove what the sold shares cost, not what they sold for
                const averageCost = currentCost / sharesOwned;
                const sharesLeft = Math.round((sharesOwned - tradeShares) * 10000) / 10000;

                if(sharesLeft <= 0) {
                    delete shares[ticker];
                    delete costs[ticker];
                } else {
                    shares[ticker] = sharesLeft;
                    costs[ticker] = currentCost - averageCost * tradeShares;
                }
            }
        }

        const averageCosts: Record<string, number> = {};

        for(const [ticker, stockShares] of Object.entries(shares)) {
            averageCosts[ticker] = costs[ticker]! / stockShares;
        }

        return averageCosts;
    } catch(error) {
        throw new AppError(500, "Failed to get average costs for owned stocks");
    }
}

// current portfolio value = stock value + cash on hand
export const getPortfolioValue = async (profileId: string) => {
    const shares = await getStockShares(profileId);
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

    const cashBalance = await getCashBalance(profileId);

    return currentStockValue + Number(cashBalance);
}

// Compares the portfolio with the last snapshot before today
export const getDailyPortfolioGainLoss = async (profileId: string) => {
    const portfolioValue = await getPortfolioValue(profileId);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    try {
        // Not always yesterday, since there are no snapshots on weekends and holidays
        const lastSnapshot = await prisma.snapshot.findFirst({
            where: {
                profileId,
                date: {
                    lt: today
                }
            },
            orderBy: {
                date: "desc"
            }
        });
    
        // 0 is for new profile
        const lastValue = lastSnapshot ? Number(lastSnapshot.totalValue) : 0;

        // Deposits since the snapshot aren't a gain, and withdrawals aren't a loss
        const newCashTransfers = await prisma.cashTransfer.findMany({
            where: {
                profileId,
                createdAt: {
                    gt: lastSnapshot?.createdAt ?? new Date(0)
                }
            }
        })
        
        let newDeposits = 0;

        for(const cashTransfer of newCashTransfers) {
            if(cashTransfer.transferType === "DEPOSIT") {
                newDeposits += Number(cashTransfer.amount);
            } else {
                newDeposits -= Number(cashTransfer.amount);
            }
        }

        const dailyGainLoss = portfolioValue - lastValue - newDeposits;
        const dailyGainLossPct = lastValue > 0 ? (dailyGainLoss / lastValue) * 100 : null;

        return {
            dailyGainLoss,
            dailyGainLossPct
        };
    } catch(error) {
        throw new AppError(500, "Failed to calculate daily portfolio gain/loss")
    }
}

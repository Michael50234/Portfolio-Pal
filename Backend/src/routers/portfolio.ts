import express from "express";
import prisma from "../prismaClient";
import type { Holding } from "../types/portfolio";
import { getStockSnapshots } from "../utilities/stocks";
import sendError from "../utilities/error";
import { getDailyPortfolioGainLoss, getPortfolioValue, getStockShares } from "../utilities/portfolio";
import { summaryQuerySchema } from "../validation/portfolio";

export const portfolioRouter = express.Router();


portfolioRouter.get("/holdings", async (req, res) => {
    const userId = req.user!.userId;

    try {
        const shares = await getStockShares(userId);

        const result: Holding[]  = [];
        const tickers = Object.keys(shares);

        const snapshots = await getStockSnapshots(tickers);

        for(const [ticker, stockShares] of Object.entries(shares)) {
            const snapshot = snapshots[ticker];

            if(!snapshot) {
                console.log("/portfolio/holdings failed")
                return sendError(500, "Internal server", res);
            }

            result.push({
                ticker,
                name: snapshot.name,
                value: snapshot.price ? snapshot.price * stockShares : null,
                shares: stockShares,
                dayChange: snapshot.change ?? null,
                dayChangePct: snapshot.changePct ?? null
            });
        }
        
        res.status(200).json({
            holdings: result
        });
    } catch(error) {
        console.log("/portfolio/holdings failed", error);
        return sendError(500, "Internal server", res);
    }
});

// current portfolio value = (stock value + cash on hand)
// Return list of user portfolio snapshots, portfolio value, all time gain/loss (val and pct), daily gain/loss (val and pct)
portfolioRouter.get("/summary", async (req, res) => {
    const userId = req.user!.userId;
    const parsed = summaryQuerySchema.safeParse({
        timePeriod: req.query.timePeriod,
    })

    if(!parsed.success) {
        return sendError(400, "Bad request", res);
    }

    const timePeriod = parsed.data.timePeriod;

    try {
        const portfolioValue = await getPortfolioValue(userId);
        const portfolioSnapshots = await prisma.snapshot.findMany({
            where: {
                userId
            },
            orderBy: {
                createdAt: 
            }
        });

        let depositLessWithdrawals = 0;

        const cashTransfers = await prisma.cashTransfer.findMany({
            where: {
                userId,
            }
        })

        for(const cashTransfer of cashTransfers) {
            const amount = Number(cashTransfer.amount);
            
            switch(cashTransfer.transferType) {
                case "DEPOSIT": 
                    depositLessWithdrawals += amount;
                case "WITHDRAWAL":
                    depositLessWithdrawals -= amount;
            }
        }

        const allTimeGainLoss = portfolioValue - depositLessWithdrawals
        const allTimeGainLossPct = (allTimeGainLoss / depositLessWithdrawals) * 100

        const dailyGainLoss = await getDailyPortfolioGainLoss(userId);

        return res.status(200).json({
            snapshots: portfolioSnapshots,
            portfolioValue: portfolioValue,
            dailyGainLoss: dailyGainLoss.dailyGainLoss,
            dailyGainLossPct: dailyGainLoss.dailyGainLossPct,
            allTimeGainLoss: allTimeGainLoss,
            allTimeGainLossPct: allTimeGainLossPct
        });
    } catch(error) {
        console.log("GET /portfolio/summary failed", error);
        sendError(500, "Internal server error", res);
    }
});

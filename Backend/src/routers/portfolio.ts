import express from "express";
import prisma from "../prismaClient";
import type { Holding } from "../types/portfolio";
import { getStartDate, getStockSnapshots } from "../utilities/stocks";
import sendError from "../utilities/error";
import { getAverageCosts, getDailyPortfolioGainLoss, getPortfolioValue, getStockShares } from "../utilities/portfolio";
import { holdingsQuerySchema, summaryQuerySchema } from "../validation/portfolio";

export const portfolioRouter = express.Router();


portfolioRouter.get("/holdings", async (req, res) => {
    const profileId = req.profile!.id;

    const parsed = holdingsQuerySchema.safeParse(req.body.query);

    if(parsed.error) {
        return sendError(400, "Bad request", res);
    }

    const { page, rowsPerPage } = parsed.data;

    try {
        const shares = await getStockShares(profileId);
        const averageCosts = await getAverageCosts(profileId);

        const result: Holding[]  = [];
        const tickers = Object.keys(shares);

        const snapshots = await getStockSnapshots(tickers);

        for(const [ticker, stockShares] of Object.entries(shares)) {
            const snapshot = snapshots[ticker];

            if(!snapshot) {
                console.error("/portfolio/holdings failed")
                return sendError(500, "Internal server", res);
            }

            const averageCost = averageCosts[ticker] ?? undefined;
            let gain = null;
            let gainPct = null;

            if(snapshot.price && averageCost) {
                const gainPerShare = snapshot.price - averageCost;
                gain = Math.round(gainPerShare * stockShares * 100) / 100;
                gainPct = Math.round(gainPerShare / averageCost * 10000) / 100;
            }

            result.push({
                ticker,
                name: snapshot.name,
                value: snapshot.price ? snapshot.price * stockShares : null,
                shares: stockShares,
                gain: gain,
                gainPct: gainPct
            });
        }
        
        // Sort to ensure consistent order for pagination
        result.sort((a, b) => a.ticker.localeCompare(b.ticker));

        res.status(200).json({
            holdings: result.slice((page - 1) * rowsPerPage, page * rowsPerPage),
            total: result.length,
        });
    } catch(error) {
        console.error("/portfolio/holdings failed", error);
        return sendError(500, "Internal server", res);
    }
});

// current portfolio value = (stock value + cash on hand)
// Return list of profile snapshots, portfolio value, all time gain/loss (val and pct), daily gain/loss (val and pct)
portfolioRouter.get("/summary", async (req, res) => {
    const profileId = req.profile!.id;
    const parsed = summaryQuerySchema.safeParse({
        timePeriod: req.query.timePeriod,
    })

    if(!parsed.success) {
        return sendError(400, "Bad request", res);
    }

    const { timePeriod } = parsed.data;

    try {
        const portfolioValue = await getPortfolioValue(profileId);
        const startDate = await getStartDate(timePeriod);
        const portfolioSnapshots = await prisma.snapshot.findMany({
            where: {
                profileId,
                date: {
                    gte: new Date(startDate)
                }
            },
            orderBy: {
                date: "asc"
            }
        });

        // Get rid of time from date, leaving only the day, month, year
        const cleanedPortfolioSnapshots = portfolioSnapshots.map((snapshot) => {
            return {
                ...snapshot,
                date: new Date(snapshot.date).toISOString().slice(0, 10)
            }
        })

        let totalDeposits = 0;

        const cashTransfers = await prisma.cashTransfer.findMany({
            where: {
                profileId,
            }
        })

        for(const cashTransfer of cashTransfers) {
            if(cashTransfer.transferType === "DEPOSIT") {
                totalDeposits += Number(cashTransfer.amount);
            } else {
                totalDeposits -= Number(cashTransfer.amount);
            }
        }

        const allTimeGainLoss = portfolioValue - totalDeposits
        const allTimeGainLossPct = totalDeposits > 0 ? (allTimeGainLoss / totalDeposits) * 100 : null

        const dailyGainLoss = await getDailyPortfolioGainLoss(profileId);

        return res.status(200).json({
            snapshots: cleanedPortfolioSnapshots,
            portfolioValue: portfolioValue,
            dailyGainLoss: dailyGainLoss.dailyGainLoss,
            dailyGainLossPct: dailyGainLoss.dailyGainLossPct,
            allTimeGainLoss: allTimeGainLoss,
            allTimeGainLossPct: allTimeGainLossPct
        });
    } catch(error) {
        console.error("GET /portfolio/summary failed", error);
        sendError(500, "Internal server error", res);
    }
});

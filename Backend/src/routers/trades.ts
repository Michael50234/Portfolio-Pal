import express, { type Request, type Response } from "express"

import { tradeSchema, getTradeParamsSchema } from "../validation/tradeSchemas";
import sendError from "../utilities/error";
import prisma from "../prismaClient"
import { isCashBalanceEnough, isHoldingEnough, lockProfile } from "../utilities/trades";
import { Prisma } from "../generated/prisma/client";
import { getAlpacaStockSnapshots, getIsMarketOpen } from "../utilities/alpaca";


export const tradesRouter = express.Router();

// Shared handler for buy and sell trades
const createTradeHandler = (tradeType: "BUY" | "SELL") => async (req: Request, res: Response) => {
    const parsed = tradeSchema.safeParse(req.body);
    const profileId = req.profile!.id;

    if(!parsed.success) {
        return sendError(400, "Invalid trade data", res);
    }

    const {ticker, shares} = parsed.data;

    try {
        const isMarketOpen = await getIsMarketOpen();

        if(!isMarketOpen) {
            return sendError(422, "Trade cannot be created since market is closed", res);
        }

        // Skip the cache so the trade uses the most recent price
        const snapshots = await getAlpacaStockSnapshots([ticker]);
        const unitPrice = snapshots[ticker]?.latestTrade?.p;

        if(!unitPrice) {
            return sendError(422, `No price available for ${ticker}`, res);
        }

        if(tradeType === "BUY" && unitPrice * shares < 1) {
            return sendError(422, "Buys must be at least $1", res);
        }

        // Round once here so cash always adds up to the cent
        const total = new Prisma.Decimal(unitPrice).times(shares).toDecimalPlaces(2);

        const isAllowed = await prisma.$transaction(async (tx) => {
            await lockProfile(tx, profileId);

            // Buys need enough cash, sells need enough shares
            const hasEnough = tradeType === "BUY"
                ? await isCashBalanceEnough(profileId, total, tx)
                : await isHoldingEnough(ticker, profileId, shares, tx);

            // If the check fails, return false
            if(!hasEnough) {
                return false;
            }

            const trade = await tx.trade.create({
                data: {
                    profileId: profileId,
                    tradeType: tradeType,
                    ticker: ticker,
                    unitPrice: unitPrice,
                    shares: shares,
                    total: total
                }
            });

            // On success, return record
            return true;
        });

        if(!isAllowed) {
            return sendError(
                422,
                tradeType === "BUY" ? "Not enough funds to buy stock" : "Not enough shares to sell",
                res
            );
        }

        return res.status(201).json({
            unitPrice: unitPrice,
            shares: shares,
            total: Number(total)
        });
    } catch (err) {
        console.error("Failed to save trade", err);
        return sendError(500, "Failed to save trade", res);
    }
};

// Create buy trade
tradesRouter.post('/buy', createTradeHandler("BUY"));

// Create sell trade
tradesRouter.post('/sell', createTradeHandler("SELL"));

// Search trades by ticker and date
tradesRouter.get('/', async (req, res) => {
    const parsed = getTradeParamsSchema.safeParse(req.query);
    const profileId = req.profile!.id;

    if(!parsed.success) {
        return sendError(400, "Invalid query params", res);
    }

    const {startDate, endDate, ticker, order, page, limit: take} = parsed.data;
    const skip = (page - 1) * take;

    const where: Prisma.TradeWhereInput = { profileId: profileId };

    const createdAt: Prisma.DateTimeFilter = {};

    if(startDate) {
        createdAt.gte = new Date(startDate);
    }

    if(endDate) {
        // Stop at the start of the next day so trades made during endDate are included
        const dayAfter = new Date(endDate);
        dayAfter.setUTCDate(dayAfter.getUTCDate() + 1);
        createdAt.lt = dayAfter;
    }

    where.createdAt = createdAt;

    if(ticker) {
        where.ticker = ticker;
    }

    try {
        // Count uses the same filter so the client knows how many pages exist
        const [trades, total] = await Promise.all([
            prisma.trade.findMany({
                where: where,
                orderBy: [
                    {createdAt: order},
                    {id: 'asc'}
                ],
                take: take,
                skip: skip,
            }),
            prisma.trade.count({ where: where }),
        ]);

        return res.status(200).json({
            // Decimal columns serialize to strings in JSON, so send numbers instead
            trades: trades.map((trade) => ({
                ...trade,
                unitPrice: Number(trade.unitPrice),
                shares: Number(trade.shares),
                total: Number(trade.total),
            })),
            total: total,
        });
    } catch (err) {
        console.error("Failed to get trades", err);
        return sendError(500, "Failed to get trades", res);
    }

})

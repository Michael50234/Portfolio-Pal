import express, { type Request, type Response } from "express"

import { tradeSchema, getTradeParamsSchema, tradeIdSchema } from "../validation/tradeSchemas";
import sendError from "../utilities/error";
import prisma from "../prismaClient"
import { isCashBalanceEnough, isHoldingEnough, lockUser } from "../utilities/trades";
import { Prisma } from "../generated/prisma/client";


export const tradesRouter = express.Router();
/*
    NOTE: This app is a portfolio TRACKER, not a brokerage or simulator.
    Users record trades that already happened, and their broker has already
    validated them. Balances and holdings are therefore expected to make sense,
    so we only do a simple check looking BACKWARDS: is there enough cash/shares
    up to the trade's own date? We do NOT validate FORWARDS: later trades that
    a backdated trade or a delete might affect are not re-checked.
*/
// Shared handler for buy and sell trades
const createTradeHandler = (tradeType: "BUY" | "SELL") => async (req: Request, res: Response) => {
    const parsed = tradeSchema.safeParse(req.body);
    const userId = req.user!.userId;

    if(!parsed.success) {
        return sendError(400, "Invalid trade data", res);
    }

    const {ticker, unitPrice, shares, date} = parsed.data;
    const tradeDate = new Date(date);

    try {
        const isAllowed = await prisma.$transaction(async (tx) => {
            await lockUser(tx, userId);

            // Buys need enough cash, sells need enough shares
            const hasEnough = tradeType === "BUY"
                ? await isCashBalanceEnough(userId, new Prisma.Decimal(unitPrice).times(shares), tradeDate, tx)
                : await isHoldingEnough(ticker, userId, shares, tradeDate, tx);

            // If the check fails, return false
            if(!hasEnough) {
                return false;
            }

            await tx.trade.create({
                data: {
                    userId: userId,
                    tradeType: tradeType,
                    ticker: ticker,
                    unitPrice: unitPrice,
                    shares: shares,
                    date: tradeDate
                }
            });

            // On success, return true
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
            message: "Saved trade"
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
    const userId = req.user!.userId;

    if(!parsed.success) {
        return sendError(400, "Invalid query params", res);
    }

    const {startDate, endDate, ticker, order, page, limit: take} = parsed.data;
    const skip = (page - 1) * take;

    const where: Prisma.TradeWhereInput = { userId: userId };

    if(startDate) {
        where.date = { gte: new Date(startDate), lte: endDate ? new Date(endDate) : new Date()}
    } else {
        where.date = { lte: endDate ? new Date(endDate) : new Date()}
    }

    if(ticker) {
        where.ticker = ticker;
    }

    try {
        // Count uses the same filter so the client knows how many pages exist
        const [trades, total] = await Promise.all([
            prisma.trade.findMany({
                where: where,
                orderBy: [
                    {date: order},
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
            })),
            total: total,
        });
    } catch (err) {
        console.error("Failed to get trades", err);
        return sendError(500, "Failed to get trades", res);
    }

})

// Delete trade
// Pass the id of the trade as a route param
tradesRouter.delete('/:tradeId', async (req, res) => {
    const parsed = tradeIdSchema.safeParse(req.params.tradeId);
    const userId = req.user!.userId;

    if(!parsed.success) {
        return sendError(400, "Invalid trade id", res);
    }

    const tradeId = parsed.data;

    try {
        const result = await prisma.$transaction(async (tx) => {
            await lockUser(tx, userId)

            const trade = await tx.trade.findFirst({
                where: {
                    userId: userId,
                    id: tradeId
                }
            })

            // If the trade doesn't exist (or isn't the user's), return false
            if(!trade) {
                return false
            }

            await tx.trade.delete({
                where: {
                    userId: userId,
                    id: tradeId,
                }
            });

            // If deletion succeeds, return true
            return true
        })

        if(!result) {
            return sendError(404, "Trade not found", res);
        }

        return res.status(200).json({
            message: "Successfully deleted trade"
        })
    } catch (err) {
        console.error("Failed to delete trade", err);
        return sendError(500, "Failed to delete trade", res);
    }

})

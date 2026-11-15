import express from "express"

import type { Trade, CashTransfer, User } from "../generated/prisma/client";
import { buyTradeBodySchema, getTradeParamsSchema, sellTradeBodySchema, tradeIdSchema } from "../validation/tradeSchemas";
import sendError from "../utilities/error";
import prisma from "../prismaClient"


export const tradesRouter = express.Router();

// Create buy trade
tradesRouter.post('/buy', async (req, res) => {
    const parsed = buyTradeBodySchema.safeParse(req.body);
    const user = req.user!;

    if(!parsed.success) {
        return sendError(400, "Invalid trade data", res);
    }

    const {ticker, unitPrice, shares, date} = parsed.data;

    try {
        await prisma.trade.create({
            data: {
                userId: user.userId,
                tradeType: "BUY",
                ticker: ticker, 
                unitPrice: unitPrice,
                shares: shares,
                date: new Date(date)
            }
        });
        
        return res.status(200).json({
            message: "Saved trade"
        })
    } catch {
        return sendError(500, "Failed to save trade", res);
    }
})

// Create sell trade
tradesRouter.post('/sell', async (req, res) => {
    const parsed = sellTradeBodySchema.safeParse(req.body);
    const userId = req.user!.userId;

    if(!parsed.success) {
        return sendError(400, "Trade data is invalid", res);
    }

    const {ticker, unitPrice, shares, date} = parsed.data;

    try {
        await prisma.trade.create({
            data: {
                userId: userId,
                tradeType: "SELL",
                ticker: ticker, 
                unitPrice: unitPrice,
                shares: shares,
                date: new Date(date)
            }
        });
        
        return res.status(200).json({
            message: "Saved trade"
        });
    } catch {
        return sendError(500, "Failed to save trade", res);
    }
})

// Search trades by ticker and date
tradesRouter.get('/', async (req, res) => {
    const parsed = getTradeParamsSchema.safeParse(req.query);
    const userId = req.user!.userId;

    if(!parsed.success) {
        return sendError(400, "Invalid query params", res);
    }

    const {date, ticker, order, page, limit: take} = parsed.data;
    const skip = (page - 1) * take;

    const where: {
        userId: string,
        date?: string,
        ticker?: string,
    } = { userId: userId };

    if(date) {
        where.date = date
    }

    if(ticker) {
        where.ticker = ticker
    }

    try {
        const trades = await prisma.trade.findMany({
            where: where,
            orderBy: {
                date: order
            },
            take: take,
            skip: skip,
        });

        return res.status(200).json({
            trades: trades
        });
    } catch {
        return sendError(500, "Failed to get trades", res);
    }

})

// Delete trade
// Pass id's of trades as query params
tradesRouter.delete('/:tradeId', async (req, res) => {
    const parsed = tradeIdSchema.safeParse(req.params.tradeId);
    const userId = req.user!.userId;

    if(!parsed.success) {
        return sendError(400, "Invalid trade invalid", res);
    }

    const tradeId = parsed.data;
    
    try {
        await prisma.trade.delete({
            where: {
                userId: userId,
                id: tradeId,
            }
        });

        return res.status(200).json({
            message: "Successfully deleted trade"
        })
    } catch {
        return sendError(500, "Couldnt delete trade", res);
    }

})

import "dotenv/config"
import express from "express"

import redisClient from "../redisClient";
import sendError, { AppError } from "../utilities/error";
import type { HistoricalBar, StockAsset, StockSnapshot, TopMovers } from "../types/stocks";
import { getStockGraphQuerySchema, getStockSnapshotsQuerySchema, searchStockQuerySchema, tickerSchema } from "../validation/stockSchemas";
import { getStockAssets, getStockGraphParams, getStockSnapshots, orderStockAscByScore } from "../utilities/stocks";
import type { AlpacaHistoricalBar, AlpacaSnapshot } from "../types/alpacaApi";
import { getAlpacaStockGraph, getAlpacaStockSnapshots, getIsMarketOpen, getTopMovers } from "../utilities/alpaca";

export const stocksRouter = express.Router();

/* 
    Returns the name and ticker of matching stocks (stock assets).
    Takes page, limit, and search text.
*/
stocksRouter.get('/', async (req, res) => {
    const parsed = searchStockQuerySchema.safeParse(req.query);

    if(!parsed.success) {
        return sendError(400, "Bad request", res);
    }
        
        const { page, limit, searchText } = parsed.data;
    const offset = (page - 1) * limit;

    // Get stock list
    let stockList: StockAsset[];
    try {
        stockList = await getStockAssets();
    } catch (error) {
        console.error("GET /stocks failed:", error);

        if(error instanceof AppError) {
            return sendError(error.status, error.message, res)
        } else {
            return sendError(500, "Internal server error", res);
        }

    }

    // Sort the stockList based on searchText scoring
    const sortedStockList = orderStockAscByScore(stockList, searchText);
    const result = sortedStockList.slice(offset, offset + limit);
    
    return res.status(200).json({
        stocks: result,
        // Total matches before paging, so the client knows how many pages exist
        total: sortedStockList.length,
    });
})

/* 
    Returns the full details of a stock or a list of stocks
    Takes a list of tickers in query params
*/
stocksRouter.get('/snapshots', async (req, res) => {
    const parsed = getStockSnapshotsQuerySchema.safeParse(req.query);
    if(!parsed.success) {
        return sendError(400, "Bad request", res);
    }

    const tickers = parsed.data.tickers;

    try {
        // Get Stock Snapshots
        const stockSnapshots = await getStockSnapshots(tickers);

        return res.status(200).json({
            stockSnapshots: stockSnapshots
        });
    } catch(error) {
        console.error("GET /stocks/snapshots failed:", error);

        if(error instanceof AppError) {
            return sendError(error.status, error.message, res)
        } else {
            // Prisma and unexpected errors
            return sendError(500, "Internal server error", res)
        }
    }
})

// Returns top 10 gainers and losers
stocksRouter.get('/top-movers', async (req, res) => {
    try {
        let alpacaTopMovers: TopMovers; 
        let topMovers: TopMovers;
        let cache = null;
        
        try {
            cache = await redisClient.get("top-movers");
        } catch(err) {
            console.error("Failed to read top-movers from cache", err);
        }

        if(cache) {
            alpacaTopMovers = JSON.parse(cache);
        } else {
            alpacaTopMovers = await getTopMovers();
            try {
                await redisClient.setEx("top-movers", 60, JSON.stringify(alpacaTopMovers));
            } catch(err) {
                console.error("Failed to cache top-movers", err);
            }
        }

        topMovers = {
            gainers: alpacaTopMovers.gainers,
            losers: alpacaTopMovers.losers,
        };

        return res.status(200).json(topMovers);
    } catch(error) {
        console.error("GET /stocks/top-movers failed:", error);

        if(error instanceof AppError) {
            return sendError(error.status, error.message, res);
        } else {
            return sendError(500, "Internal server error", res);
        }
    }
})

// Returns whether the US stock market is open right now
// Cached, so only use this for display. Anything that must be exact should call getIsMarketOpen directly
stocksRouter.get('/market-status', async (req, res) => {
    try {
        let cached: string | null = null;

        try {
            cached = await redisClient.get("market-status");
        } catch(err) {
            console.error("Failed to read market-status from cache", err);
        }

        let isOpen: boolean;

        if(cached !== null) {
            isOpen = JSON.parse(cached);
        } else {
            isOpen = await getIsMarketOpen();

            // Make data stale after 30 seconds
            try {
                await redisClient.setEx("market-status", 30, JSON.stringify(isOpen));
            } catch(err) {
                console.error("Failed to cache market-status", err);
            }
        }

        return res.status(200).json({ isOpen });
    } catch(error) {
        console.error("GET /stocks/market-status failed:", error);

        if(error instanceof AppError) {
            return sendError(error.status, error.message, res);
        } else {
            return sendError(500, "Internal server error", res);
        }
    }
})

// Establishes a web socket connection for sending real time data for a stock
stocksRouter.get('/real-time-data/:ticker', (req, res) => {

})

// Returns the over time graph for a stock
stocksRouter.get('/:ticker/graph', async (req, res) => {
    const parsedParams = tickerSchema.safeParse(req.params.ticker);
    const parsedQuery = getStockGraphQuerySchema.safeParse(req.query);

    if(!parsedParams.success || !parsedQuery.success) {
        return sendError(400, "Bad Request", res);
    }

    const ticker = parsedParams.data;
    const { timePeriod } = parsedQuery.data;

    try {
        const { start, end, timeframe } = await getStockGraphParams(timePeriod);

        const alpacaBars: AlpacaHistoricalBar[] | undefined = await getAlpacaStockGraph(ticker, start, end, timeframe)

        if(!alpacaBars) {
            return sendError(404, "No data found for ticker", res);
        }

        const bars: HistoricalBar[] = alpacaBars.map((alpacaBar) => {
            return {
                time: alpacaBar.t,
                price: alpacaBar.c
            }
        })

        return res.status(200).json(bars)
    } catch (error) {
        console.error("GET /stocks/:ticker/graph failed:", error);

        if(error instanceof AppError) {
            return sendError(error.status, error.message, res);
        } else {
            return sendError(500, "Internal server error", res);
        }
    }

})
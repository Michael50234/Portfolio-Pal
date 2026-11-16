import "dotenv/config"
import express from "express"

import redisClient from "../redisClient";
import sendError from "../utilities/error";
import type { HistoricalBar, StockAsset, StockSnapshot, TopMovers } from "../types/stocks";
import { getStockGraphQuerySchema, getStockSnapshotsQuerySchema, searchStockQuerySchema, tickerSchema } from "../validation/stockSchemas";
import { getStockAssets, getStockGraphParams, scoreMatch } from "../utilities/stocks";
import type { AlpacaHistoricalBar, AlpacaSnapshot } from "../types/alpacaApi";
import { getStockGraph, getStockSnapshots, getTopMovers } from "../utilities/alpaca";

export const stocksRouter = express.Router();

// Returns the name and ticker of matching stocks (stock assets)
// Takes page, limit, and search text
stocksRouter.get('/', async (req, res) => {
    const parsed = searchStockQuerySchema.safeParse(req.query);

    if(!parsed.success) {
        return sendError(400, "Bad request", res);
    }

    const { page, limit, searchText } = parsed.data;
    // Since first page is 1
    const offset = (page - 1) * limit;

    // Get stock list
    let stockList: StockAsset[];
    try {
        stockList = await getStockAssets();
    } catch (err) {
        console.error("Failed to fetch stock list", err);
        return sendError(500, "Internal server error", res);
    }

    // Sort the stockList based on searchText scoring
    const sortedStockList = stockList
        .map((stock) => { return {score: scoreMatch(stock, searchText), ...stock} })
        .filter((stock) => stock.score != 0 )
        .sort((a, b) =>
            b.score - a.score ||
            a.ticker.length - b.ticker.length ||
            a.ticker.localeCompare(b.ticker)
        )
        .map((stock) => { return { ticker: stock.ticker, name: stock.name } })

    const result = sortedStockList.slice(offset, offset + limit);
    
    return res.status(200).json({
        stocks: result,
        // Total matches before paging, so the client knows how many pages exist
        total: sortedStockList.length,
    });
})

// Returns the full details of a stock or a list of stocks
// Takes a list of tickers in query params
stocksRouter.get('/snapshots', async (req, res) => {
    const parsed = getStockSnapshotsQuerySchema.safeParse(req.query);
    if(!parsed.success) {
        return sendError(400, "Bad request", res);
    }

    const tickers = parsed.data.tickers;
    const toFetch: string[] = [];
    let alpacaSnapshots: Record<string, AlpacaSnapshot> = {};

    try {
        // Get stock list
        const stockList = await getStockAssets();

        // Reject the request if any ticker isn't a known stock
        const knownTickers = new Set(stockList.map((stock) => stock.ticker));
        const unknownTickers = tickers.filter((ticker) => !knownTickers.has(ticker));

        if(unknownTickers.length > 0) {
            return sendError(400, `Unknown tickers: ${unknownTickers.join(", ")}`, res);
        }

        // Take data from cache if available
        let cached: (string | null)[] = tickers.map(() => null);
        try {
            cached = await redisClient.mGet(tickers.map((ticker) => `snapshot:${ticker}`));
        } catch (err) {
            console.log("Failed to read snapshots from cache", err);
        }

        tickers.forEach((ticker, i) => {
            const stock = cached[i];

            if(!stock) {
                toFetch.push(ticker);
            } else {
                alpacaSnapshots[ticker] = JSON.parse(stock);
            }
        });

        // If data not in cache, then fetch
        let data: Record<string, AlpacaSnapshot> = {};
        if(toFetch.length > 0) {
            data = await getStockSnapshots(toFetch);

            // Add fetched snapshots to cache
            for (const key in data) {
                try {
                    await redisClient.setEx(`snapshot:${key}`, 60, JSON.stringify(data[key]));
                } catch (err) {
                    console.log(`Failed to write snapshot:${key} to cache`, err);
                }
            }
        }

        alpacaSnapshots = {
            ...alpacaSnapshots,
            ...data
        }

        const stockDetailsList: Record<string, StockSnapshot> = {}
        const namesByTicker = new Map(stockList.map((stock) => [stock.ticker, stock.name]));

        // Convert alpacaSnapshots into desired object shape 
        for (const key in alpacaSnapshots) {
            const name = namesByTicker.get(key) ?? "";

            let change = null;
            let changePct = null;
            if (alpacaSnapshots[key]?.prevDailyBar?.c && alpacaSnapshots[key]?.latestTrade?.p) {
                const rawChange = alpacaSnapshots[key].latestTrade.p - alpacaSnapshots[key].prevDailyBar.c;
                change = Math.round(rawChange * 100) / 100;
                changePct = Math.round(rawChange / alpacaSnapshots[key].prevDailyBar.c * 10000) / 100;
            }

            stockDetailsList[key] = {
                ticker: key,
                name: name,
                price: alpacaSnapshots[key]?.latestTrade?.p ?? null,
                priceTime: alpacaSnapshots[key]?.latestTrade?.t ?? null,
                open: alpacaSnapshots[key]?.dailyBar?.o ?? null,
                dayHigh: alpacaSnapshots[key]?.dailyBar?.h ?? null,
                dayLow: alpacaSnapshots[key]?.dailyBar?.l ?? null,
                volume: alpacaSnapshots[key]?.dailyBar?.v ?? null,
                bid: alpacaSnapshots[key]?.latestQuote?.bp ?? null,
                ask: alpacaSnapshots[key]?.latestQuote?.ap ?? null,
                previousClose: alpacaSnapshots[key]?.prevDailyBar?.c ?? null,
                change: change,
                changePct: changePct,
            };
        }

        return res.status(200).json({
            stockDetails: stockDetailsList
        });
    } catch (err) {
        console.error("Failed to fetch stock snapshots", err);
        return sendError(500, "Internal server error", res)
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
    } catch(err) {
        console.error("Failed to fetch top movers", err);
        return sendError(500, "Internal server error", res);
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

        const alpacaBars: AlpacaHistoricalBar[] | undefined = await getStockGraph(ticker, start, end, timeframe)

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
    } catch (err) {
        console.error("Failed to fetch graph data", err);
        return sendError(500, "Internal server error", res);
    }

})
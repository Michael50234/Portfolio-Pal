import redisClient from "../redisClient";
import type { AlpacaAsset, AlpacaSnapshot } from "../types/alpacaApi";
import type { MarketDay, StockAsset, StockSnapshot, TimePeriod, TopMover, TopMovers } from "../types/stocks";
import { getAlpacaStockAssets, getAlpacaStockSnapshots, getTopMovers, getUSMarketDays } from "./alpaca";
import { AppError } from "./error";

// Extract ticker and company name from stockList items
export const createSlimList = (stockList: AlpacaAsset[]): StockAsset[] => {
    const slimList = stockList.map((stock) => {
        return {
            ticker: stock.symbol,
            name: stock.name
        };
    });

    return slimList;
}

// Score each stock based on search text
export const scoreMatch = (stock: StockAsset, q: string) => {
    const ticker = stock.ticker.toLowerCase();
    const name = stock.name.toLowerCase();

    if (ticker === q) return 4;            // exact ticker
    if (ticker.startsWith(q)) return 3;    // ticker starts with
    if (name.startsWith(q)) return 2;      // name starts with
    if (name.includes(q)) return 1;        // name contains
    return 0;    
}

// Sort stocks ASC by score
export const orderStockAscByScore = (stockList: StockAsset[], searchText: string) => {
    const sortedStockList = stockList
        .map((stock) => { return {score: scoreMatch(stock, searchText), ...stock} })
        .filter((stock) => stock.score != 0 )
        .sort((a, b) =>
            b.score - a.score ||
            a.ticker.length - b.ticker.length ||
            a.ticker.localeCompare(b.ticker)
        )
        .map((stock) => { return { ticker: stock.ticker, name: stock.name } })

    return sortedStockList;
}

// Get a list of stock assets (name and ticker)
export const getStockAssets = async (): Promise<StockAsset[]> => {
    // Get data from redis cache
    let stockListJSON: string | null = null;
    try {
        stockListJSON = await redisClient.get("stockList");
    } catch (err) {
        console.error("Failed to read stockList from cache", err);
    }

    // Fetch otherwise
    if(!stockListJSON) {
        const body = await getAlpacaStockAssets();
        const stockList = createSlimList(body);

        stockListJSON = JSON.stringify(stockList);

        // Make data stale after 24 hours
        try {
            await redisClient.setEx("stockList", 60 * 60 * 24, stockListJSON);
        } catch (err) {
            console.error("Failed to write stockList to cache", err);
        }
    }

    // Covert JSON to array
    return JSON.parse(stockListJSON);
}

export const getStockSnapshots = async (tickers: string[], ) => {
    const toFetch: string[] = [];
    let alpacaSnapshots: Record<string, AlpacaSnapshot> = {};

    // Get stock list
    const stockList = await getStockAssets();

    // Reject the request if any ticker isn't a known stock
    const knownTickers = new Set(stockList.map((stock) => stock.ticker));
    const unknownTickers = tickers.filter((ticker) => !knownTickers.has(ticker));

    if(unknownTickers.length > 0) {
        throw new AppError(400, `Unknown tickers: ${unknownTickers.join(", ")}`)
    }

    // Take data from cache if available
    let cached: (string | null)[] = [];
    try {
        cached = await redisClient.mGet(tickers.map((ticker) => `snapshot:${ticker}`));
    } catch (err) {
        console.error("Failed to read snapshots from cache", err);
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
        data = await getAlpacaStockSnapshots(toFetch);

        // Add fetched snapshots to cache
        for (const key in data) {
            try {
                await redisClient.setEx(`snapshot:${key}`, 60, JSON.stringify(data[key]));
            } catch (err) {
                console.error(`Failed to write snapshot:${key} to cache`, err);
            }
       }
    }

    alpacaSnapshots = {
        ...alpacaSnapshots,
        ...data
    }

    const stockSnapshots: Record<string, StockSnapshot> = {}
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

        stockSnapshots[key] = {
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

    return stockSnapshots;
}

// Alpaca only gives top movers in USD, so use the CAD prices from their snapshots instead
export const getTopMoversInCAD = async (): Promise<TopMovers> => {
    const topMovers = await getTopMovers();

    const tickers = [...topMovers.gainers, ...topMovers.losers].map((stock) => stock.symbol);
    const snapshots = await getStockSnapshots(tickers);

    const convertToCAD = (stock: TopMover) => {
        return {
            ...stock,
            price: snapshots[stock.symbol]?.price ?? null,
            change: snapshots[stock.symbol]?.change ?? null
        };
    }

    return {
        gainers: topMovers.gainers.map(convertToCAD),
        losers: topMovers.losers.map(convertToCAD)
    };
}

type GraphParams = { timeframe: string; start: string; end: string };

const TIMEFRAMES: Record<TimePeriod, string> = {
    "1D": "5Min", "5D": "15Min", "1M": "1Hour", "6M": "1Day",
    "YTD": "1Day", "1Y": "1Day", "5Y": "1Week", "All": "1Month",
};

// Get the last n market open days
const getLastNUSMarketOpenDays = async (n: number) => {
    const start = new Date();
    const end = new Date();

    start.setDate(start.getDate() - 14);

    const data = await getUSMarketDays(start, end);
    return data.slice(-n)
}

// Get the date of the market open day daysToGet market open days ago
const getOpenDayStart = async (n: number): Promise<string> => {
    const lastNOpenDays = await getLastNUSMarketOpenDays(n);
    const date = lastNOpenDays[0]?.date;

    if (!date) {
        console.error("No market open days found")
        throw new AppError(500, "No market open days found");
    }
    return date;
}

// Get the date that is the given number of months before now
const monthsAgo = (months: number): string => {
    const start = new Date();
    start.setMonth(start.getMonth() - months);
    return start.toISOString();
}

// Get the start date for getting graph data given the desired timePeriod
// getOpenDayStart returns date string from alpaca while other cases return ISO format date
// Alpaca accepts both formats for times so its fine here
export const getStartDate = async (timePeriod: TimePeriod): Promise<string> => {
    // Earliest date to request for the "All" time period
    const EARLIEST_START = new Date("2016-01-01T00:00:00Z").toISOString();

    switch (timePeriod) {
        case "1D":
            return getOpenDayStart(1);
        case "5D":
            return getOpenDayStart(5);
        case "1M":
            return monthsAgo(1);
        case "6M":
            return monthsAgo(6);
        case "YTD": {
            const start = new Date();
            start.setMonth(0, 1); // January 1st (months are 0-indexed)
            return start.toISOString();
        }
        case "1Y":
            return monthsAgo(12);
        case "5Y":
            return monthsAgo(60);
        case "All":
            return EARLIEST_START;
    }
}

// Returns timeframe, start, end for the graph
// Takes time period that we want data for
export const getStockGraphParams = async (timePeriod: TimePeriod): Promise<GraphParams> => {
    // End time is 15 minutes from now because of the limitations of the free api plan
    const end = new Date(Date.now() - 1000 * 60 * 15).toISOString();
    const start = await getStartDate(timePeriod)

    return {
        timeframe: TIMEFRAMES[timePeriod],
        start: start,
        end: end
    }
}
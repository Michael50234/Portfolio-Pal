import type { AlpacaAsset, AlpacaHistoricalBar, AlpacaMover, AlpacaSnapshot } from "../types/alpacaApi";
import type { MarketDay, StockSnapshot, TimePeriod, TopMovers } from "../types/stocks";
import type z from "zod";
import { AppError } from "./error";


// return a list of stock ticker and name objects
export const getAlpacaStockAssets = async (): Promise<AlpacaAsset[]> => {
    const response = await fetch("https://paper-api.alpaca.markets/v2/assets?status=active&asset_class=us_equity", {
        method: "GET",
        headers: {
            "APCA-API-KEY-ID": process.env.ALPACA_API_KEY!,
            "APCA-API-SECRET-KEY": process.env.ALPACA_API_SECRET_KEY!,
        }
    });

    if(!response.ok) {
        throw new AppError(500, `Alpaca assets request failed: ${response.status}`);
    }

    const body: AlpacaAsset[] = await response.json();
    return body;
}

// return a list of market open days within time period
export const getUSMarketDays = async (start: Date, end: Date): Promise<MarketDay[]> => {
    const response = await fetch(`https://paper-api.alpaca.markets/v2/calendar?date_type=TRADING&start=${start.toISOString()}&end=${end.toISOString()}`, {
        method: 'GET',
        headers: {
            'APCA-API-KEY-ID': process.env.ALPACA_API_KEY!,
            'APCA-API-SECRET-KEY': process.env.ALPACA_API_SECRET_KEY!,
        }
    });

    if(!response.ok) {
        throw new AppError(500, "Failed to fetch market open days")
    }

    const data: MarketDay[] = await response.json();
    return data;
}

// Return whether the US stock market is open right now (accounts for weekends, holidays and early closes)
export const getIsMarketOpen = async (): Promise<boolean> => {
    const response = await fetch("https://paper-api.alpaca.markets/v2/clock", {
        method: "GET",
        headers: {
            "APCA-API-KEY-ID": process.env.ALPACA_API_KEY!,
            "APCA-API-SECRET-KEY": process.env.ALPACA_API_SECRET_KEY!,
        }
    });

    if(!response.ok) {
        throw new AppError(500, "Failed to fetch market status from Alpaca");
    }

    const data: { is_open: boolean } = await response.json();
    return data.is_open;
}

// Return a list of stock snapshots
export const getAlpacaStockSnapshots = async (toFetch: string[]): Promise<Record<string, AlpacaSnapshot>> => {
    // Add searchParams to api address
    const apiURL = new URL("https://data.alpaca.markets/v2/stocks/snapshots");
    apiURL.searchParams.set("currency", "CAD");
    apiURL.searchParams.set("symbols", toFetch.join(","));

    // fetch snapshots for non-cached stocks
    const response = await fetch(apiURL.toString(), {
        method: "GET",
        headers: {
            "APCA-API-KEY-ID": process.env.ALPACA_API_KEY!,
            "APCA-API-SECRET-KEY": process.env.ALPACA_API_SECRET_KEY!
        }
    });

    if(!response.ok) {
        throw new AppError(500, "Failed to fetch stock snapshots from Alpaca");
    }

    const data = await response.json();
    return data;
}

export const getTopMovers = async (): Promise<TopMovers> => {
    const response = await fetch('https://data.alpaca.markets/v1beta1/screener/stocks/movers?top=10', {
        method: "GET",
        headers: {
            'APCA-API-KEY-ID': process.env.ALPACA_API_KEY!,
            'APCA-API-SECRET-KEY': process.env.ALPACA_API_SECRET_KEY!,
        },
    });

    if(!response.ok) {
        throw new AppError(500, "Failed to fetch top movers from Alpaca");
    }

    const data = await response.json();

    const gainers = data.gainers.map((gainer: AlpacaMover) => {
        return {
            ...gainer,
            ticker: gainer.symbol,
        }
    });

    const losers = data.losers.map((loser: AlpacaMover) => {
        return {
            ...loser,
            ticker: loser.symbol,
        }
    });

    return {
        gainers,
        losers
    }
}

export const getAlpacaStockGraph = async (ticker: string, start: string, end: string, timeframe: string): Promise<AlpacaHistoricalBar[] | undefined> => {
    const apiURL = new URL("https://data.alpaca.markets/v2/stocks/bars");
    // Set query params
    apiURL.searchParams.set("symbols", ticker);
    apiURL.searchParams.set("timeframe", timeframe);
    apiURL.searchParams.set("start", start);
    apiURL.searchParams.set("end", end);
    apiURL.searchParams.set("limit", "10000");
    apiURL.searchParams.set("adjustment", "raw");
    apiURL.searchParams.set("feed", "sip");
    apiURL.searchParams.set("currency", "CAD");

    const response = await fetch(apiURL.toString(), {
        method: "GET",
        headers: {
            'APCA-API-KEY-ID': process.env.ALPACA_API_KEY!,
            'APCA-API-SECRET-KEY': process.env.ALPACA_API_SECRET_KEY!,
        },
    });

    if(!response.ok) {
        throw new AppError(500, "Failed to fetch graph data");
    }

    const data = await response.json();
    const alpacaBars: AlpacaHistoricalBar[] | undefined = data?.bars?.[ticker];

    return alpacaBars;
}

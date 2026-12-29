import express from "express"
import prisma from "../prismaClient";
import { getWatchListSchema } from "../validation/watchListSchemas";
import sendError, { AppError } from "../utilities/error";
import { startsWith } from "zod";
import { getStockAssets, getStockSnapshots, orderStockAscByScore } from "../utilities/stocks";
import { tickerSchema } from "../validation/stockSchemas";
import type { StockSnapshot } from "../types/stocks";

export const watchListRouter = express.Router();

// Search Watchlist Stocks
watchListRouter.get('', async (req, res) => {
    const profileId = req.profile!.id;

    const parsed = getWatchListSchema.safeParse(req.query);

    if(parsed.error) {
        sendError(400, "Invalid search params", res);
        return;
    }

    const { searchText, page, rowsPerPage: take } = parsed.data;

    try {
        // Get list of all stock assets
        const stockAssets = await getStockAssets();

        // Create list of assets for watched stocks
        const watchList = await prisma.watchListItem.findMany({
            where: {
                profileId: profileId
            }
        })

        const watchedTickers = watchList.map((watchListItem) => watchListItem.ticker)
        const watchedStockAssets = stockAssets.filter((asset) => {
            return watchedTickers.includes(asset.ticker);
        });

        // Sort assets based on score with search text
        const sortedAssetList = orderStockAscByScore(watchedStockAssets, searchText);

        // Pagination
        const offset = (page - 1) * take;
        const paginatedStockList = sortedAssetList.slice(offset, offset + take);

        // Get snapshots
        let sortedStockSnapshots: (StockSnapshot | undefined)[];
        if(paginatedStockList.length > 0) {
            const stockSnapshots = await getStockSnapshots(paginatedStockList.map((asset) => asset.ticker));
            // We do this since getStockSnapshots(...) doesn't guarantee sorted
            sortedStockSnapshots = paginatedStockList.map((asset) => stockSnapshots[asset.ticker]);
        } else {
            sortedStockSnapshots = [];
        }

        res.status(200).json({
            stockSnapshots: sortedStockSnapshots,
            total: sortedAssetList.length
        });
    } catch(error) {
        console.error("GET /watch-list failed:", error);

        if(error instanceof AppError) {
            return sendError(error.status, error.message, res);
        } else {
            return sendError(500, "Internal server error", res);
        }
    }
})


watchListRouter.route('/:ticker')
    // Create watchListItem
    .post(async (req, res) => {
        const profileId = req.profile!.id;
        const parsed = tickerSchema.safeParse(req.params.ticker);

        if(!parsed.success) {
            return sendError(400, "Invalid search params", res);
        }

        const ticker = parsed.data;

        try {
            await prisma.watchListItem.create({
                data: {
                    profileId: profileId,
                    ticker: ticker,
                }
            });

            return res.status(201).json({
                message: `Successfully added ${ticker} to watchlist`
            });
        } catch(error) {
            console.error("POST /watch-list/:stock-tracker failed:", error);
            return sendError(500, "Internal server error", res); 
        }
    })
    // Delete watchListItem
    .delete(async (req, res) => {
        const profileId = req.profile!.id;
        const parsed = tickerSchema.safeParse(req.params.ticker);
        
        if(!parsed.success) {
            return sendError(400, "Invalid search params", res);
        }

        const ticker = parsed.data;

        try {
            await prisma.watchListItem.delete({
                where: {
                    profileId_ticker: {
                        profileId, ticker
                    }
                }
            });

            return res.status(200).json({
                message: "Succcessfully removed stock from stocklist"
            });
        } catch(error) {
            console.error("DELETE /watch-list/:stock-ticker");
            return sendError(500, "Internal server error", res);
        }
    })
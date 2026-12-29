import "dotenv/config";
import prisma from "../src/prismaClient";

import { hashPassword } from "../src/utilities/auth";

const seed = async () => {
    // Delete user richmanBob and their related records
    await prisma.user.deleteMany({
        where: {
            username: "richmanBob"
        }
    });

    // Create user richmanBob and their profiles
    const hashedPassword = hashPassword("123123");

    const seededUser = await prisma.user.create({
        data: {
            username: "richmanBob",
            password: await hashedPassword,
            profiles: {
                create: [{
                    name: "Tech Stocks",
                }, {
                    name: "Mining Stocks"
                }, {
                    name: "Mixed Stocks"
                }]
            }
        },
        include: {
            profiles: true
        }
    });

    // Fetch the Mixed Stocks Profile
    const mixedStocksProfile = await prisma.profile.findFirst({
        where: {
            userId: seededUser.id,
            name: "Mixed Stocks"
        }
    })

    if(!mixedStocksProfile) {
        console.log("Failed to fetch Mixed Stock")
        throw new Error("Failed to fetch Mixed Stock")
    }

    // Create cash transfers for Mixed Stocks Profile
    await prisma.cashTransfer.createMany({
        data: [
            { transferType: "DEPOSIT" as const, amount: 10000, createdAt: new Date("2026-09-01T14:00:00Z"), profileId: mixedStocksProfile.id },
            { transferType: "DEPOSIT" as const, amount: 5000, createdAt: new Date("2026-10-15T14:00:00Z"), profileId: mixedStocksProfile.id },
            { transferType: "WITHDRAWAL" as const, amount: 1500, createdAt: new Date("2026-11-20T16:00:00Z"), profileId: mixedStocksProfile.id },
            { transferType: "DEPOSIT" as const, amount: 2000, createdAt: new Date("2026-12-10T15:00:00Z"), profileId: mixedStocksProfile.id },
        ]
    });

    // Create trades for Mixed Stocks Profile
    await prisma.trade.createMany({
        data: [
            { tradeType: "BUY" as const, ticker: "AAPL", shares: 10, unitPrice: 230, total: 2300, createdAt: new Date("2026-09-02T15:00:00Z"), profileId: mixedStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "KO", shares: 30, unitPrice: 70, total: 2100, createdAt: new Date("2026-09-03T15:30:00Z"), profileId: mixedStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "JPM", shares: 8, unitPrice: 300, total: 2400, createdAt: new Date("2026-09-14T17:00:00Z"), profileId: mixedStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "XOM", shares: 25, unitPrice: 115, total: 2875, createdAt: new Date("2026-10-16T15:00:00Z"), profileId: mixedStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "AAPL", shares: 5, unitPrice: 245.5, total: 1227.5, createdAt: new Date("2026-10-20T18:00:00Z"), profileId: mixedStocksProfile.id },
            { tradeType: "SELL" as const, ticker: "KO", shares: 10, unitPrice: 71.8, total: 718, createdAt: new Date("2026-11-09T16:00:00Z"), profileId: mixedStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "NEM", shares: 12.5, unitPrice: 88.4, total: 1105, createdAt: new Date("2026-11-18T19:00:00Z"), profileId: mixedStocksProfile.id },
            { tradeType: "SELL" as const, ticker: "JPM", shares: 3, unitPrice: 312.25, total: 936.75, createdAt: new Date("2026-12-02T16:30:00Z"), profileId: mixedStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "WMT", shares: 15, unitPrice: 104.2, total: 1563, createdAt: new Date("2026-12-11T15:45:00Z"), profileId: mixedStocksProfile.id },
        ]
    });

    // Create snapshots for Mixed Stocks Profile
    await prisma.snapshot.createMany({
        data: [
            { date: new Date("2026-09-04"), totalValue: 10021.4, profileId: mixedStocksProfile.id },
            { date: new Date("2026-09-11"), totalValue: 10064.75, profileId: mixedStocksProfile.id },
            { date: new Date("2026-09-18"), totalValue: 9987.3, profileId: mixedStocksProfile.id },
            { date: new Date("2026-09-25"), totalValue: 10112.6, profileId: mixedStocksProfile.id },
            { date: new Date("2026-10-02"), totalValue: 10186.25, profileId: mixedStocksProfile.id },
            { date: new Date("2026-10-09"), totalValue: 10143.9, profileId: mixedStocksProfile.id },
            { date: new Date("2026-10-16"), totalValue: 15228.45, profileId: mixedStocksProfile.id },
            { date: new Date("2026-10-23"), totalValue: 15341.8, profileId: mixedStocksProfile.id },
            { date: new Date("2026-10-30"), totalValue: 15276.15, profileId: mixedStocksProfile.id },
            { date: new Date("2026-11-06"), totalValue: 15448.7, profileId: mixedStocksProfile.id },
            { date: new Date("2026-11-13"), totalValue: 15532.35, profileId: mixedStocksProfile.id },
            { date: new Date("2026-11-20"), totalValue: 14096.2, profileId: mixedStocksProfile.id },
            { date: new Date("2026-11-27"), totalValue: 14215.85, profileId: mixedStocksProfile.id },
            { date: new Date("2026-12-04"), totalValue: 14302.4, profileId: mixedStocksProfile.id },
            { date: new Date("2026-12-11"), totalValue: 16378.65, profileId: mixedStocksProfile.id },
            { date: new Date("2026-12-18"), totalValue: 16291.1, profileId: mixedStocksProfile.id },
            { date: new Date("2026-12-21"), totalValue: 16345.25, profileId: mixedStocksProfile.id },
            { date: new Date("2026-12-22"), totalValue: 16402.8, profileId: mixedStocksProfile.id },
            { date: new Date("2026-12-23"), totalValue: 16378.45, profileId: mixedStocksProfile.id },
            { date: new Date("2026-12-24"), totalValue: 16437.9, profileId: mixedStocksProfile.id },
            { date: new Date("2026-12-28"), totalValue: 16489.35, profileId: mixedStocksProfile.id },
        ]
    });

    // Create watchlist items for Mixed Stocks Profile
    await prisma.watchListItem.createMany({
        data: [
            { ticker: "COST", profileId: mixedStocksProfile.id },
            { ticker: "DIS", profileId: mixedStocksProfile.id },
            { ticker: "V", profileId: mixedStocksProfile.id },
            { ticker: "PG", profileId: mixedStocksProfile.id },
            { ticker: "HD", profileId: mixedStocksProfile.id },
            { ticker: "MCD", profileId: mixedStocksProfile.id },
        ]
    });

    // Fetch the Tech Stocks Profile
    const techStocksProfile = await prisma.profile.findFirst({
        where: {
            userId: seededUser.id,
            name: "Tech Stocks"
        }
    })

    if(!techStocksProfile) {
        console.log("Failed to fetch Tech Stocks")
        throw new Error("Failed to fetch Tech Stocks")
    }

    // Create cash transfers for Tech Stocks Profile
    await prisma.cashTransfer.createMany({
        data: [
            { transferType: "DEPOSIT" as const, amount: 15000, createdAt: new Date("2026-09-01T14:00:00Z"), profileId: techStocksProfile.id },
            { transferType: "DEPOSIT" as const, amount: 5000, createdAt: new Date("2026-10-05T14:00:00Z"), profileId: techStocksProfile.id },
            { transferType: "DEPOSIT" as const, amount: 3000, createdAt: new Date("2026-11-16T15:00:00Z"), profileId: techStocksProfile.id },
            { transferType: "WITHDRAWAL" as const, amount: 2000, createdAt: new Date("2026-12-15T16:00:00Z"), profileId: techStocksProfile.id },
        ]
    });

    // Create trades for Tech Stocks Profile
    await prisma.trade.createMany({
        data: [
            { tradeType: "BUY" as const, ticker: "NVDA", shares: 20, unitPrice: 180, total: 3600, createdAt: new Date("2026-09-02T15:00:00Z"), profileId: techStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "MSFT", shares: 8, unitPrice: 505.25, total: 4042, createdAt: new Date("2026-09-04T16:30:00Z"), profileId: techStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "GOOGL", shares: 15, unitPrice: 240.4, total: 3606, createdAt: new Date("2026-09-16T17:00:00Z"), profileId: techStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "AMD", shares: 20, unitPrice: 165.5, total: 3310, createdAt: new Date("2026-10-06T15:15:00Z"), profileId: techStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "NVDA", shares: 10, unitPrice: 192.3, total: 1923, createdAt: new Date("2026-10-22T18:00:00Z"), profileId: techStocksProfile.id },
            { tradeType: "SELL" as const, ticker: "AMD", shares: 8, unitPrice: 178.25, total: 1426, createdAt: new Date("2026-11-10T16:00:00Z"), profileId: techStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "META", shares: 5, unitPrice: 640.8, total: 3204, createdAt: new Date("2026-11-17T19:00:00Z"), profileId: techStocksProfile.id },
            { tradeType: "SELL" as const, ticker: "MSFT", shares: 2, unitPrice: 521.4, total: 1042.8, createdAt: new Date("2026-12-03T16:30:00Z"), profileId: techStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "AMZN", shares: 10, unitPrice: 231.15, total: 2311.5, createdAt: new Date("2026-12-17T15:45:00Z"), profileId: techStocksProfile.id },
        ]
    });

    // Create snapshots for Tech Stocks Profile
    await prisma.snapshot.createMany({
        data: [
            { date: new Date("2026-09-04"), totalValue: 15048.2, profileId: techStocksProfile.id },
            { date: new Date("2026-09-11"), totalValue: 15236.75, profileId: techStocksProfile.id },
            { date: new Date("2026-09-18"), totalValue: 15102.4, profileId: techStocksProfile.id },
            { date: new Date("2026-09-25"), totalValue: 15418.9, profileId: techStocksProfile.id },
            { date: new Date("2026-10-02"), totalValue: 15587.35, profileId: techStocksProfile.id },
            { date: new Date("2026-10-09"), totalValue: 20692.1, profileId: techStocksProfile.id },
            { date: new Date("2026-10-16"), totalValue: 20455.6, profileId: techStocksProfile.id },
            { date: new Date("2026-10-23"), totalValue: 20874.25, profileId: techStocksProfile.id },
            { date: new Date("2026-10-30"), totalValue: 21136.8, profileId: techStocksProfile.id },
            { date: new Date("2026-11-06"), totalValue: 20921.45, profileId: techStocksProfile.id },
            { date: new Date("2026-11-13"), totalValue: 21304.7, profileId: techStocksProfile.id },
            { date: new Date("2026-11-20"), totalValue: 24218.55, profileId: techStocksProfile.id },
            { date: new Date("2026-11-27"), totalValue: 24487.3, profileId: techStocksProfile.id },
            { date: new Date("2026-12-04"), totalValue: 24731.9, profileId: techStocksProfile.id },
            { date: new Date("2026-12-11"), totalValue: 24596.15, profileId: techStocksProfile.id },
            { date: new Date("2026-12-18"), totalValue: 22784.6, profileId: techStocksProfile.id },
            { date: new Date("2026-12-21"), totalValue: 22895.35, profileId: techStocksProfile.id },
            { date: new Date("2026-12-22"), totalValue: 23041.7, profileId: techStocksProfile.id },
            { date: new Date("2026-12-23"), totalValue: 22968.2, profileId: techStocksProfile.id },
            { date: new Date("2026-12-24"), totalValue: 23102.85, profileId: techStocksProfile.id },
            { date: new Date("2026-12-28"), totalValue: 23247.5, profileId: techStocksProfile.id },
        ]
    });

    // Create watchlist items for Tech Stocks Profile
    await prisma.watchListItem.createMany({
        data: [
            { ticker: "AAPL", profileId: techStocksProfile.id },
            { ticker: "AVGO", profileId: techStocksProfile.id },
            { ticker: "TSLA", profileId: techStocksProfile.id },
            { ticker: "CRM", profileId: techStocksProfile.id },
            { ticker: "ORCL", profileId: techStocksProfile.id },
            { ticker: "NFLX", profileId: techStocksProfile.id },
        ]
    });

    // Fetch the Mining Stocks Profile
    const miningStocksProfile = await prisma.profile.findFirst({
        where: {
            userId: seededUser.id,
            name: "Mining Stocks"
        }
    })

    if(!miningStocksProfile) {
        console.log("Failed to fetch Mining Stocks")
        throw new Error("Failed to fetch Mining Stocks")
    }

    // Create cash transfers for Mining Stocks Profile
    await prisma.cashTransfer.createMany({
        data: [
            { transferType: "DEPOSIT" as const, amount: 6000, createdAt: new Date("2026-09-08T14:00:00Z"), profileId: miningStocksProfile.id },
            { transferType: "DEPOSIT" as const, amount: 2500, createdAt: new Date("2026-10-26T14:00:00Z"), profileId: miningStocksProfile.id },
            { transferType: "WITHDRAWAL" as const, amount: 500, createdAt: new Date("2026-12-01T16:00:00Z"), profileId: miningStocksProfile.id },
        ]
    });

    // Create trades for Mining Stocks Profile
    await prisma.trade.createMany({
        data: [
            { tradeType: "BUY" as const, ticker: "NEM", shares: 20, unitPrice: 84.5, total: 1690, createdAt: new Date("2026-09-09T15:00:00Z"), profileId: miningStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "FCX", shares: 35, unitPrice: 44.2, total: 1547, createdAt: new Date("2026-09-10T15:30:00Z"), profileId: miningStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "SCCO", shares: 10, unitPrice: 118.6, total: 1186, createdAt: new Date("2026-09-24T17:00:00Z"), profileId: miningStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "BHP", shares: 30, unitPrice: 55.4, total: 1662, createdAt: new Date("2026-10-27T15:00:00Z"), profileId: miningStocksProfile.id },
            { tradeType: "SELL" as const, ticker: "FCX", shares: 15, unitPrice: 41.3, total: 619.5, createdAt: new Date("2026-11-05T16:00:00Z"), profileId: miningStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "RIO", shares: 20, unitPrice: 68.75, total: 1375, createdAt: new Date("2026-11-24T19:00:00Z"), profileId: miningStocksProfile.id },
            { tradeType: "SELL" as const, ticker: "SCCO", shares: 4, unitPrice: 112.9, total: 451.6, createdAt: new Date("2026-12-08T16:30:00Z"), profileId: miningStocksProfile.id },
            { tradeType: "BUY" as const, ticker: "NEM", shares: 7.5, unitPrice: 86.2, total: 646.5, createdAt: new Date("2026-12-16T15:45:00Z"), profileId: miningStocksProfile.id },
        ]
    });

    // Create snapshots for Mining Stocks Profile
    await prisma.snapshot.createMany({
        data: [
            { date: new Date("2026-09-11"), totalValue: 5978.3, profileId: miningStocksProfile.id },
            { date: new Date("2026-09-18"), totalValue: 5921.45, profileId: miningStocksProfile.id },
            { date: new Date("2026-09-25"), totalValue: 6034.8, profileId: miningStocksProfile.id },
            { date: new Date("2026-10-02"), totalValue: 5887.2, profileId: miningStocksProfile.id },
            { date: new Date("2026-10-09"), totalValue: 5812.65, profileId: miningStocksProfile.id },
            { date: new Date("2026-10-16"), totalValue: 5765.9, profileId: miningStocksProfile.id },
            { date: new Date("2026-10-23"), totalValue: 5841.35, profileId: miningStocksProfile.id },
            { date: new Date("2026-10-30"), totalValue: 8296.4, profileId: miningStocksProfile.id },
            { date: new Date("2026-11-06"), totalValue: 8188.75, profileId: miningStocksProfile.id },
            { date: new Date("2026-11-13"), totalValue: 8092.1, profileId: miningStocksProfile.id },
            { date: new Date("2026-11-20"), totalValue: 8154.6, profileId: miningStocksProfile.id },
            { date: new Date("2026-11-27"), totalValue: 8047.25, profileId: miningStocksProfile.id },
            { date: new Date("2026-12-04"), totalValue: 7489.3, profileId: miningStocksProfile.id },
            { date: new Date("2026-12-11"), totalValue: 7402.85, profileId: miningStocksProfile.id },
            { date: new Date("2026-12-18"), totalValue: 7516.7, profileId: miningStocksProfile.id },
            { date: new Date("2026-12-21"), totalValue: 7488.15, profileId: miningStocksProfile.id },
            { date: new Date("2026-12-22"), totalValue: 7534.6, profileId: miningStocksProfile.id },
            { date: new Date("2026-12-23"), totalValue: 7561.9, profileId: miningStocksProfile.id },
            { date: new Date("2026-12-24"), totalValue: 7527.4, profileId: miningStocksProfile.id },
            { date: new Date("2026-12-28"), totalValue: 7583.25, profileId: miningStocksProfile.id },
        ]
    });

    // Create watchlist items for Mining Stocks Profile
    await prisma.watchListItem.createMany({
        data: [
            { ticker: "VALE", profileId: miningStocksProfile.id },
            { ticker: "AEM", profileId: miningStocksProfile.id },
            { ticker: "HL", profileId: miningStocksProfile.id },
        ]
    });
}

try {
    await seed();
} finally {
    await prisma.$disconnect();
}
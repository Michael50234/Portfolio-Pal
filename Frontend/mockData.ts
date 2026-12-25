// Fake data for building the frontend. Each object matches what the backend route sends

// GET /profiles/:profileId/portfolio/holdings
export const mockHoldings = {
    holdings: [
        {
            ticker: "AAPL",
            name: "Apple Inc.",
            value: 5778.0,
            shares: 15,
            gain: 498.0,
            gainPct: 9.43
        },
        {
            ticker: "NVDA",
            name: "NVIDIA Corporation",
            value: 2100.0,
            shares: 8,
            gain: 540.0,
            gainPct: 34.62
        },
        {
            ticker: "MSFT",
            name: "Microsoft Corporation",
            value: 2340.31,
            shares: 3.3333,
            gain: 40.33,
            gainPct: 1.75
        },
        {
            ticker: "SHOP",
            name: "Shopify Inc.",
            value: 2250.15,
            shares: 10.5,
            gain: -74.55,
            gainPct: -3.21
        },
        // {
        //     ticker: "TSLA",
        //     name: "Tesla, Inc.",
        //     value: 1496.0,
        //     shares: 2.5,
        //     gain: -141.5,
        //     gainPct: -8.64
        // },
        // {
        //     ticker: "BRK.B",
        //     name: "Berkshire Hathaway Inc. Class B Common Stock",
        //     value: null,
        //     shares: 0.5,
        //     gain: null,
        //     gainPct: null
        // }
    ],
    total: 6
};

// GET /profiles/:profileId/portfolio/summary
export const mockPortfolioSummary = {
    snapshots: [
        {
            profileId: "mock-profile",
            date: "2026-11-12T00:00:00.000Z",
            totalValue: 15000,
            createdAt: "2026-11-12T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-11-13T00:00:00.000Z",
            totalValue: 14962.4,
            createdAt: "2026-11-13T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-11-16T00:00:00.000Z",
            totalValue: 15048.15,
            createdAt: "2026-11-16T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-11-17T00:00:00.000Z",
            totalValue: 15121.7,
            createdAt: "2026-11-17T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-11-18T00:00:00.000Z",
            totalValue: 15080.33,
            createdAt: "2026-11-18T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-11-19T00:00:00.000Z",
            totalValue: 14895.6,
            createdAt: "2026-11-19T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-11-20T00:00:00.000Z",
            totalValue: 14810.25,
            createdAt: "2026-11-20T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-11-23T00:00:00.000Z",
            totalValue: 14902.8,
            createdAt: "2026-11-23T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-11-24T00:00:00.000Z",
            totalValue: 15010.45,
            createdAt: "2026-11-24T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-11-25T00:00:00.000Z",
            totalValue: 15095.1,
            createdAt: "2026-11-25T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-11-27T00:00:00.000Z",
            totalValue: 15140.75,
            createdAt: "2026-11-27T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-11-30T00:00:00.000Z",
            totalValue: 15060.2,
            createdAt: "2026-11-30T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-12-01T00:00:00.000Z",
            totalValue: 14985.9,
            createdAt: "2026-12-01T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-12-02T00:00:00.000Z",
            totalValue: 15102.35,
            createdAt: "2026-12-02T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-12-03T00:00:00.000Z",
            totalValue: 15215.8,
            createdAt: "2026-12-03T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-12-04T00:00:00.000Z",
            totalValue: 15290.4,
            createdAt: "2026-12-04T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-12-07T00:00:00.000Z",
            totalValue: 15245.65,
            createdAt: "2026-12-07T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-12-08T00:00:00.000Z",
            totalValue: 15330.2,
            createdAt: "2026-12-08T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-12-09T00:00:00.000Z",
            totalValue: 15468.55,
            createdAt: "2026-12-09T21:30:00.000Z"
        },
        {
            profileId: "mock-profile",
            date: "2026-12-10T00:00:00.000Z",
            totalValue: 15418.9,
            createdAt: "2026-12-10T21:30:00.000Z"
        }
    ],
    portfolioValue: 15562.28,
    dailyGainLoss: 143.38,
    dailyGainLossPct: 0.93,
    allTimeGainLoss: 562.28,
    allTimeGainLossPct: 3.75
};

// GET /profiles/:profileId/cash
export const mockCash = {
    balance: 1597.82
};

// GET /profiles/:profileId/cash/history
export const mockCashTransfers = {
    cashTransfers: [
        {
            id: "mock-transfer-1",
            amount: 10000,
            transferType: "DEPOSIT" as const,
            profileId: "mock-profile",
            createdAt: "2026-11-12T14:05:22.000Z"
        },
        {
            id: "mock-transfer-2",
            amount: 2500,
            transferType: "DEPOSIT" as const,
            profileId: "mock-profile",
            createdAt: "2026-11-20T16:41:09.000Z"
        },
        {
            id: "mock-transfer-3",
            amount: 500,
            transferType: "WITHDRAWAL" as const,
            profileId: "mock-profile",
            createdAt: "2026-12-01T15:12:47.000Z"
        },
        {
            id: "mock-transfer-4",
            amount: 1500,
            transferType: "DEPOSIT" as const,
            profileId: "mock-profile",
            createdAt: "2026-12-09T18:30:00.000Z"
        },
        {
            id: "mock-transfer-5",
            amount: 750,
            transferType: "DEPOSIT" as const,
            profileId: "mock-profile",
            createdAt: "2026-12-18T13:54:31.000Z"
        }
    ],
    total: 20,
};

// GET /profiles/:profileId/watch-list
export const mockWatchList = {
    stockSnapshots: [
        {
            ticker: "AMZN",
            name: "Amazon.com, Inc.",
            price: 318.45,
            priceTime: "2026-12-11T20:59:58.000Z",
            open: 314.73,
            dayHigh: 321.0,
            dayLow: 311.9,
            volume: 1204500,
            bid: 318.42,
            ask: 318.48,
            previousClose: 314.1,
            change: 4.35,
            changePct: 1.38
        },
        {
            ticker: "COST",
            name: "Costco Wholesale Corporation",
            price: 1342.8,
            priceTime: "2026-12-11T20:59:58.000Z",
            open: 1353.95,
            dayHigh: 1362.06,
            dayLow: 1333.4,
            volume: 98200,
            bid: 1342.77,
            ask: 1342.83,
            previousClose: 1351.25,
            change: -8.45,
            changePct: -0.63
        },
        {
            ticker: "DIS",
            name: "The Walt Disney Company",
            price: 158.9,
            priceTime: "2026-12-11T20:59:58.000Z",
            open: 159.22,
            dayHigh: 160.17,
            dayLow: 157.79,
            volume: 310400,
            bid: 158.87,
            ask: 158.93,
            previousClose: 158.9,
            change: 0.0,
            changePct: 0.0
        },
        {
            ticker: "GOOGL",
            name: "Alphabet Inc. Class A",
            price: 412.65,
            priceTime: "2026-12-11T20:59:58.000Z",
            open: 406.11,
            dayHigh: 415.95,
            dayLow: 402.46,
            volume: 875300,
            bid: 412.62,
            ask: 412.68,
            previousClose: 405.3,
            change: 7.35,
            changePct: 1.81
        },
        {
            ticker: "NEWCO",
            name: "A Newly Listed Company With No Trades Yet",
            price: null,
            priceTime: null,
            open: null,
            dayHigh: null,
            dayLow: null,
            volume: null,
            bid: null,
            ask: null,
            previousClose: null,
            change: null,
            changePct: null
        }
    ]
};

// GET /stocks/top-movers
export const mockTopMovers = {
    gainers: [
        {
            symbol: "MOCKA",
            price: 4.82,
            change: 2.23,
            percent_change: 86.12
        },
        {
            symbol: "MOCKB",
            price: 12.35,
            change: 4.35,
            percent_change: 54.4
        },
        {
            symbol: "MOCKC",
            price: 2.17,
            change: 0.7,
            percent_change: 47.62
        },
        {
            symbol: "MOCKD",
            price: 31.9,
            change: 8.79,
            percent_change: 38.05
        },
        {
            symbol: "MOCKE",
            price: 7.64,
            change: 1.93,
            percent_change: 33.8
        },
        {
            symbol: "MOCKF",
            price: 0.92,
            change: 0.21,
            percent_change: 29.58
        },
        {
            symbol: "MOCKG",
            price: 18.46,
            change: 3.96,
            percent_change: 27.31
        },
        {
            symbol: "MOCKH",
            price: 142.75,
            change: 28.46,
            percent_change: 24.9
        },
        {
            symbol: "MOCKI",
            price: 5.03,
            change: 0.93,
            percent_change: 22.68
        },
        {
            symbol: "MOCKJ",
            price: null,
            change: null,
            percent_change: 21.15
        }
    ],
    losers: [
        {
            symbol: "MOCKK",
            price: 1.26,
            change: -1.18,
            percent_change: -48.37
        },
        {
            symbol: "MOCKL",
            price: 8.41,
            change: -5.42,
            percent_change: -39.2
        },
        {
            symbol: "MOCKM",
            price: 3.58,
            change: -1.92,
            percent_change: -34.91
        },
        {
            symbol: "MOCKN",
            price: 22.1,
            change: -9.67,
            percent_change: -30.44
        },
        {
            symbol: "MOCKO",
            price: 0.67,
            change: -0.27,
            percent_change: -28.72
        },
        {
            symbol: "MOCKP",
            price: 14.95,
            change: -5.15,
            percent_change: -25.63
        },
        {
            symbol: "MOCKQ",
            price: 6.3,
            change: -1.9,
            percent_change: -23.17
        },
        {
            symbol: "MOCKR",
            price: 87.2,
            change: -23.26,
            percent_change: -21.06
        },
        {
            symbol: "MOCKS",
            price: 2.88,
            change: -0.72,
            percent_change: -19.89
        },
        {
            symbol: "MOCKT",
            price: 10.54,
            change: -2.35,
            percent_change: -18.25
        }
    ]
};

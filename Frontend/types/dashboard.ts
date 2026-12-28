
export type Holding = {
    ticker: string,
    name: string,
    value: number | null,
    shares: number,
    gain: number | null,
    gainPct: number | null
};

export type HoldingsResponse = {
    holdings: Holding[]
};

export type PortfolioSnapshot = {
    profileId: string,
    date: string,
    totalValue: number,
    createdAt: string
};

export type PortfolioSummary = {
    snapshots: PortfolioSnapshot[],
    portfolioValue: number,
    dailyGainLoss: number,
    dailyGainLossPct: number | null,
    allTimeGainLoss: number,
    allTimeGainLossPct: number | null
};

export type CashBalance = {
    balance: number
};

export type StockSnapshot = {
    ticker: string,
    name: string,
    price: number | null,
    priceTime: string | null,
    open: number | null,
    dayHigh: number | null,
    dayLow: number | null,
    volume: number | null,
    bid: number | null,
    ask: number | null,
    previousClose: number | null,
    change: number | null,
    changePct: number | null
};

export type WatchListResponse = {
    stockSnapshots: StockSnapshot[]
};

// Top movers
export type TopMover = {
    ticker: string,
    price: number | null,
    change: number | null,
    percent_change: number
};

export type TopMovers = {
    gainers: TopMover[],
    losers: TopMover[]
};

export type CashTransfer = {
    id: string,
    amount: number,
    transferType: "DEPOSIT" | "WITHDRAWAL",
    profileId: string,
    createdAt: string
}
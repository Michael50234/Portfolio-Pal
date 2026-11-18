import { Prisma } from "../generated/prisma/client";

// Anything Decimal can be built from
type DecimalInput = Prisma.Decimal | number | string;

// Locks the user's row until the transaction ends, so concurrent trades for the same user run one at a time.
// FOR UPDATE makes Postgres hold the row for this transaction and make other transactions wait until it commits or rolls back.
// After it commits or rolls back, the transaction will release all its locks
export async function lockUser(tx: Prisma.TransactionClient, userId: string) {
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;
}

// Get the amount of shares the user holds for a stock
// Uses Decimal arithmetic so fractional shares don't pick up floating point error
export async function getStockHolding(ticker: string, userId: string, date: Date, tx: Prisma.TransactionClient) {
    let shares = new Prisma.Decimal(0);

    const trades = await tx.trade.findMany({
        where: {
            ticker: ticker,
            userId: userId,
            date: { lte: date }
        }
    })

    for(const trade of trades) {
        if(trade.tradeType === "BUY") {
            shares = shares.plus(trade.shares);
        } else if(trade.tradeType === "SELL") {
            shares = shares.minus(trade.shares);
        }
    }

    return shares;
}

export async function isHoldingEnough(ticker: string, userId: string, required: DecimalInput, date: Date, tx: Prisma.TransactionClient) {
    return new Prisma.Decimal(required).lte(await getStockHolding(ticker, userId, date, tx));
}


export async function getCashBalance(userId: string, date: Date, tx: Prisma.TransactionClient) {
    let balance = new Prisma.Decimal(0);

    const trades = await tx.trade.findMany({
        where: {
            userId: userId,
            date: { lte: date }
        }
    })

    for(const trade of trades) {
        const value = trade.unitPrice.times(trade.shares);

        if(trade.tradeType === "BUY") {
            balance = balance.minus(value);
        } else if(trade.tradeType === "SELL") {
            balance = balance.plus(value);
        }
    }

    const cashTransfers = await tx.cashTransfer.findMany({
        where: {
            userId: userId,
            date: { lte: date }
        }
    })

    for(const transfer of cashTransfers) {
        if(transfer.transferType === "WITHDRAWAL") {
            balance = balance.minus(transfer.amount);
        } else if(transfer.transferType === "DEPOSIT") {
            balance = balance.plus(transfer.amount);
        }
    }

    return balance;
}

export async function isCashBalanceEnough(userId: string, required: DecimalInput, date: Date, tx: Prisma.TransactionClient) {
    return new Prisma.Decimal(required).lte(await getCashBalance(userId, date, tx));
}

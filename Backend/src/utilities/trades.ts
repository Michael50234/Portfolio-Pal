import { Prisma } from "../generated/prisma/client";
import { getCashBalance } from "./cash";

// Anything Decimal can be built from
type DecimalInput = Prisma.Decimal | number | string;

// Locks the profile's row until the transaction ends, so concurrent trades for the same profile run one at a time.
// FOR UPDATE makes Postgres hold the row for this transaction and make other transactions wait until it commits or rolls back.
// After it commits or rolls back, the transaction will release all its locks
export async function lockProfile(tx: Prisma.TransactionClient, profileId: string) {
    await tx.$queryRaw`SELECT id FROM "Profile" WHERE id = ${profileId} FOR UPDATE`;
}

// Get the amount of shares the profile holds for a stock
// Uses Decimal arithmetic so fractional shares don't pick up floating point error
export async function getStockHolding(ticker: string, profileId: string, tx: Prisma.TransactionClient) {
    let shares = new Prisma.Decimal(0);

    const trades = await tx.trade.findMany({
        where: {
            ticker: ticker,
            profileId: profileId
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

export async function isHoldingEnough(ticker: string, profileId: string, required: DecimalInput, tx: Prisma.TransactionClient) {
    return new Prisma.Decimal(required).lte(await getStockHolding(ticker, profileId, tx));
}

export async function isCashBalanceEnough(profileId: string, required: DecimalInput, tx: Prisma.TransactionClient) {
    return new Prisma.Decimal(required).lte(await getCashBalance(profileId, tx));
}

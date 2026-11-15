import prisma from "../prismaClient";


// Get the amount of shares the user holds for a stock
export async function getStockHolding(ticker: string, userId: string) {
    let shares: number = 0;

    const trades = await prisma.trade.findMany({
        where: {
            ticker: ticker,
            userId: userId,
        }
    })

    for(const trade of trades) {
        if(trade.tradeType === "BUY") {
            shares += Number(trade.shares);
        } else if(trade.tradeType === "SELL") {
            shares -= Number(trade.shares);
        }
    }

    return shares;
}

export async function isHoldingEnough(ticker: string, userId: string, required: number) {
    return required >= await getStockHolding(ticker, userId);
}


export async function getCashBalance(userId: string) {
    let balance: number = 0;

    const trades = await prisma.trade.findMany({
        where: {
            userId: userId
        }
    })

    for(const trade of trades) {
        if(trade.tradeType === "BUY") {
            balance -= Number(trade.unitPrice) * Number(trade.shares);
        } else if(trade.tradeType === "SELL") {
            balance += Number(trade.unitPrice) * Number(trade.shares);
        }
    }

    const cashTransfers = await prisma.cashTransfer.findMany({
        where: {
            userId: userId
        }
    })

    for(const transfer of cashTransfers) {
        if(transfer.transferType === "WITHDRAWAL") {
            balance -= Number(transfer.amount);
        } else if(transfer.transferType === "DEPOSIT") {
            balance += Number(transfer.amount);
        }
    }

    return balance;
}

export async function isCashBalanceEnough(userId: string, required: number) {
    return required <= (await getCashBalance(userId));
}
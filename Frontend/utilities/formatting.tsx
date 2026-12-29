export const formatCurrency = (amount: number) => {
    return amount.toLocaleString("en-CA", {
        style: "currency",
        currency: "CAD",
    });
}

export const formatGainLossCurrency = (amount: number) => {
    if(amount >= 0) {
        return `+${formatCurrency(amount)}`;
    } else {
        return `-${formatCurrency(Math.abs(amount))}`;
    }
}

export const formatGainLossPercent = (percent: number) => {
    if(percent >= 0) {
        return `+${percent.toFixed(2)}%`;
    } else {
        return `-${Math.abs(percent).toFixed(2)}%`;
    }
}
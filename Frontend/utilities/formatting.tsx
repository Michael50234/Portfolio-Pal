export const formatGainLossCurrency = (amount: number) => {
    if(amount >= 0) {
        return `+$${amount}`;
    } else {
        return `-$${Math.abs(amount)}`;
    }
}

export const formatGainLossPercent = (percent: number) => {
    if(percent >= 0) {
        return `+${percent}%`;
    } else {
        return `-${Math.abs(percent)}%`;
    }
}

export const formatCurrency = (amount: number) => {
    return `$${amount}`
}

export type Holding = {
    ticker: string,
    name: string,
    value: number | null,
    shares: number,
    gain: number | null,
    gainPct: number | null
}
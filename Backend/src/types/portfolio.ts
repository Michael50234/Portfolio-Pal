
export type Holding = {
    ticker: string,
    name: string,
    value: number | null,
    shares: number,
    dayChange: number | null ,
    dayChangePct: number | null
}
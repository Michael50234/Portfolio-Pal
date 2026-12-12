import z from "zod"

export const summaryQuerySchema = z.object({
    timePeriod: z.enum(["1D", "5D", "1M", "6M", "YTD", "1Y", "5Y", "All" ])
})
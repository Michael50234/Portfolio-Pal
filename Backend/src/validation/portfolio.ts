import z, { number } from "zod"

export const summaryQuerySchema = z.object({
    timePeriod: z.enum(["5D", "1M", "6M", "YTD", "1Y", "5Y", "All"])
})

export const holdingsQuerySchema = z.object({
    page: z.coerce.number().int().positive(),
    rowsPerPage: z.enum(["4"]).transform((n) => Number(n))
});
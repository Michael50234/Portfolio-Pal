import z from "zod";

export const getWatchListSchema = z.object({
    searchText: z.string().trim().lowercase().default(""),
    page: z.coerce.number().int().positive().default(1),
    rowsPerPage: z.coerce.number().int().positive().max(100).default(10)
})


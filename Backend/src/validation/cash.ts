import z from "zod";

export const createCashTransferSchema = z.object({
    amount: z.coerce.number().int().positive().max(1_000_000),
    transferType: z.enum(["DEPOSIT", "WITHDRAWAL"])
});

export const getTransferHistoryQuerySchema = z.object({
    page: z.coerce.number().int().positive(),
    rowsPerPage: z.enum(["5"]).transform((num) => Number(num)) 
});

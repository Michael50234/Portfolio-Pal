import z from "zod";

export const createCashTransferSchema = z.object({
    amount: z.coerce.number().int().positive().max(1_000_000)
});

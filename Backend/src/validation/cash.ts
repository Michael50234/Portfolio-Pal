import z from "zod";

export const createCashTransferSchema = z.object({
    transferType: z.enum(["DEPOSIT", "WITHDRAWAL"]),
    amount: z.coerce.number().int().positive(),
    date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .refine((date) => new Date(date) <= new Date(), "Date cannot be in the future")
});

export const cashTransferId = z.uuid();
import z from "zod"
import { TradeType } from "../generated/prisma/enums";

export const tradeIdSchema = z.uuid();

export const tradeSchema = z.object({
    ticker: z.string().trim().toUpperCase(),
    unitPrice: z.number().positive(),
    shares: z.number().int().positive(),
    date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .refine((d) => new Date(d) <= new Date(), "Date can't be in the future")
});

export const buyTradeBodySchema = tradeSchema;

export const sellTradeBodySchema = tradeSchema;

export const getTradeParamsSchema = z.object({
    ticker: z.string().trim().toUpperCase().optional(),
    date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}/)
        .refine((d) => new Date(d) <= new Date(), "Date cannot be in the future")
        .optional(),
    order: z.enum(["asc", "desc"]),
    page: z.coerce.number().positive().default(1),
    limit: z.coerce.number().positive().max(100).default(10),
});
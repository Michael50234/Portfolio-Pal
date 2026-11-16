import z from "zod"
import { tickerSchema } from "./stockSchemas";

export const tradeIdSchema = z.uuid();

// Used for both buy and sell bodies
export const tradeSchema = z.object({
    ticker: tickerSchema,
    unitPrice: z.number().positive(),
    shares: z.number().positive(),
    date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .refine((d) => new Date(d) <= new Date(), "Date can't be in the future")
});

export const getTradeParamsSchema = z.object({
    ticker: tickerSchema.optional(),
    startDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .refine((d) => new Date(d) <= new Date(), "Date cannot be in the future")
        .optional(),
    endDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .refine((d) => new Date(d) <= new Date(), "Date cannot be in the future")
        .optional(),
    order: z.enum(["asc", "desc"]).default("desc"),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
}).refine(
    // YYYY-MM-DD strings sort the same as dates, so a string compare is enough
    (p) => !p.startDate || !p.endDate || p.startDate <= p.endDate,
    { message: "startDate must be on or before endDate", path: ["endDate"] }
);

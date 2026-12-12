import z from "zod";

export const createProfileSchema = z.object({
    name: z.string().trim().min(1).max(50)
});

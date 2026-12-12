import prisma from "../prismaClient";
import type { Prisma } from "../generated/prisma/client";


export function getUserById(id: string) {
    return prisma.user.findUnique({
        where: {
            id: id
        }
    })
}

// Locks the user's row until the transaction ends, so concurrent requests from the same user run one at a time
export async function lockUser(tx: Prisma.TransactionClient, userId: string) {
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;
}

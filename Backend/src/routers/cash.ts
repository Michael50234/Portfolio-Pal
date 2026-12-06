import express from "express";
import sendError from "../utilities/error";
import prisma from "../prismaClient";
import { Prisma } from "../generated/prisma/client";
import { cashTransferId, createCashTransferSchema } from "../validation/cash";
import { getCashBalance } from "../utilities/cash";

export const cashRouter = express.Router();

// Get user's cash balance
cashRouter.get("/", async (req, res) => {
    const userId = req.user!.userId;

    try {
        const cashBalance = await getCashBalance(userId)

        return res.status(200).json({
            balance: cashBalance
        });
    } catch(error) {
        console.log("GET /cash failed", error);
        sendError(500, "Internal server error", res);
    }
})

cashRouter.post("/transfer", async (req, res) => {
    const userId = req.user!.userId;

    const parsed = createCashTransferSchema.safeParse(req.body);

    if(!parsed.success) {
        return sendError(400, "Bad request body", res);
    }

    const {amount, date, transferType} = parsed.data;

    try {
        await prisma.cashTransfer.create({
            data: {
                userId: userId, 
                amount: amount,
                date: new Date(date),
                transferType: transferType
            }
        });

        return res.status(201).json("Successfully created cash transfer");
    } catch(error) {
        console.error("POST /cash/transfer failed");
        sendError(500, "Internal server error", res);
    }

})

cashRouter.delete("/transfer/:transferId", async (req, res) => {
    const userId = req.user!.userId;
    const parsed = cashTransferId.safeParse(req.params.transferId);

    if(!parsed.success) {
        return sendError(400, "Bad request body", res);
    }

    const transferId = parsed.data;

    try {
        await prisma.cashTransfer.delete({
            where: {
                userId: userId,
                id: transferId
            }
        });

        return res.status(200).json({
            message: "Deleted cash transfer"
        })
    } catch(error) {
        console.log("DELETE transfer/:transferId failed", error);
        return sendError(500, "Internal server error", res);
    }
})

// Gets all cash transfers for user
cashRouter.get("/history", async (req, res) => {
    const userId = req.user!.userId;

    try {
        const cashTransfers = await prisma.cashTransfer.findMany({
            where: {
                userId: userId
            }
        });

        res.status(200).json({
            cashTransfers: cashTransfers
        });
    } catch(error) {
        console.log("GET /history failed", error);
        return sendError(500, "Internal server error", res);
    }
})




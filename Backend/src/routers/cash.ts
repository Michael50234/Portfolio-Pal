import express from "express";
import sendError from "../utilities/error";
import prisma from "../prismaClient";
import { createCashTransferSchema } from "../validation/cash";
import { getCashBalance } from "../utilities/cash";

export const cashRouter = express.Router();

// Get profile's cash balance
cashRouter.get("/", async (req, res) => {
    const profileId = req.profile!.id;

    try {
        const cashBalance = await getCashBalance(profileId)

        return res.status(200).json({
            balance: Number(cashBalance)
        });
    } catch(error) {
        console.log("GET /cash failed", error);
        sendError(500, "Internal server error", res);
    }
})

// Deposit cash into profile
cashRouter.post("/transfer", async (req, res) => {
    const profileId = req.profile!.id;

    const parsed = createCashTransferSchema.safeParse(req.body);

    if(!parsed.success) {
        return sendError(400, "Bad request body", res);
    }

    const {amount} = parsed.data;

    try {
        await prisma.cashTransfer.create({
            data: {
                profileId: profileId,
                amount: amount
            }
        });

        return res.status(201).json("Successfully created cash transfer");
    } catch(error) {
        console.error("POST /cash/transfer failed", error);
        sendError(500, "Internal server error", res);
    }

})

// Gets all deposits for profile
cashRouter.get("/history", async (req, res) => {
    const profileId = req.profile!.id;

    try {
        const cashTransfers = await prisma.cashTransfer.findMany({
            where: {
                profileId: profileId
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




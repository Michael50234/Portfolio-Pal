import express from "express";
import sendError from "../utilities/error";
import prisma from "../prismaClient";
import { createCashTransferSchema, getTransferHistoryQuerySchema } from "../validation/cash";
import { getCashBalance } from "../utilities/cash";
import { isCashBalanceEnough, lockProfile } from "../utilities/trades";

export const cashRouter = express.Router();

// Get profile's cash balance
cashRouter.get("", async (req, res) => {
    const profileId = req.profile!.id;

    try {
        const cashBalance = await getCashBalance(profileId)

        return res.status(200).json({
            balance: Number(cashBalance)
        });
    } catch(error) {
        console.error("GET /cash failed", error);
        sendError(500, "Internal server error", res);
    }
})

cashRouter.post("/transfers", async (req, res) => {
    const profileId = req.profile!.id;

    const parsed = createCashTransferSchema.safeParse(req.body);

    if(!parsed.success) {
        return sendError(400, "Bad request body", res);
    }

    const {amount, transferType} = parsed.data;

    try {
        const isAllowed = await prisma.$transaction(async (tx) => {
            await lockProfile(tx, profileId);

            // Withdrawals need enough cash
            if(transferType === "WITHDRAWAL" && !await isCashBalanceEnough(profileId, amount, tx)) {
                return false;
            }

            await tx.cashTransfer.create({
                data: {
                    profileId: profileId,
                    amount: amount,
                    transferType: transferType
                }
            });

            return true;
        });

        if(!isAllowed) {
            return sendError(422, "Not enough funds to withdraw", res);
        }

        return res.status(201).json("Successfully created cash transfer");
    } catch(error) {
        console.error("POST /cash/transfer failed", error);
        sendError(500, "Internal server error", res);
    }

})

// Gets all cash transfers for profile
cashRouter.get("/transfers", async (req, res) => {
    const profileId = req.profile!.id;
    const parsed = getTransferHistoryQuerySchema.safeParse(req.query);

    if(parsed.error) {
        return sendError(400, "Bad request body", res);
    }

    const {page, rowsPerPage} = parsed.data;

    try {
        const cashTransfers = await prisma.cashTransfer.findMany({
            where: {
                profileId: profileId
            },
            take: rowsPerPage,
            skip: (page - 1) * rowsPerPage,
            orderBy: { createdAt: "desc" }
        });

        const totalCashTransfers = await prisma.cashTransfer.count({
            where: {
                profileId: profileId
            }
        });

        const formattedCashTransfers = cashTransfers.map((transfer) => {
            return {
                ...transfer,
                amount: Number(transfer.amount)
            }
        })

        res.status(200).json({
            cashTransfers: formattedCashTransfers,
            total: totalCashTransfers,
        });
    } catch(error) {
        console.error("GET /history failed", error);
        return sendError(500, "Internal server error", res);
    }
})




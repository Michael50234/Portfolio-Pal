import express from "express";

import prisma from "../prismaClient";
import sendError, { AppError } from "../utilities/error";
import { lockUser } from "../utilities/user";
import { createProfileSchema } from "../validation/profiles";

export const profilesRouter = express.Router();

const MAX_PROFILES = 3;

// Get user's profiles
profilesRouter.get('/', async (req, res) => {
    const userId = req.user!.userId;

    try {
        const profiles = await prisma.profile.findMany({
            where: {
                userId: userId
            },
            orderBy: {
                createdAt: "asc"
            }
        });

        return res.status(200).json({
            profiles: profiles
        });
    } catch(error) {
        console.error("GET /profiles failed:", error);
        return sendError(500, "Internal server error", res);
    }
})

// Create profile
profilesRouter.post('/', async (req, res) => {
    const userId = req.user!.userId;
    const parsed = createProfileSchema.safeParse(req.body);

    if(!parsed.success) {
        return sendError(400, "Invalid profile name", res);
    }

    const { name } = parsed.data;

    try {
        const profile = await prisma.$transaction(async (tx) => {
            // Lock so two requests at once can't both pass the checks
            await lockUser(tx, userId);

            const existingProfile = await tx.profile.findFirst({
                where: {
                    userId: userId,
                    name: name
                }
            });

            if(existingProfile) {
                throw new AppError(409, "You already have a profile with this name");
            }

            const numUserProfiles = await tx.profile.count({
                where: {
                    userId: userId
                }
            });

            if(numUserProfiles >= MAX_PROFILES) {
                throw new AppError(422, `User already has the max of ${MAX_PROFILES} profiles`)
            }

            return await tx.profile.create({
                data: {
                    userId: userId,
                    name: name
                }
            });
        });

        return res.status(201).json({
            message: `Created new profile with name ${name}`
        });
    } catch(error) {
        if(error instanceof AppError) {
            return sendError(error.status, error.message, res);
        }

        console.error("POST /profiles failed:", error);
        return sendError(500, "Internal server error", res);
    }
})

// Delete profile
profilesRouter.delete('/:profileId', async (req, res) => {
    const userId = req.user!.userId;
    const profileId = req.params.profileId;

    try {
        const profile = await prisma.profile.findFirst({
            where: {
                id: profileId,
                userId: userId
            }
        });

        if(!profile) {
            return sendError(404, "Profile not found", res);
        }

        await prisma.profile.delete({
            where: {
                id: profile.id
            }
        });

        return res.status(200).json({
            message: "Successfully deleted profile"
        });
    } catch(error) {
        console.error("DELETE /profiles/:profileId failed:", error);
        return sendError(500, "Internal server error", res);
    }
})

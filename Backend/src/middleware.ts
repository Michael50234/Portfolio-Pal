import type { NextFunction, Request, Response } from "express";
import { errors, jwtVerify } from "jose";

import sendError from "./utilities/error";
import prisma from "./prismaClient";

const secret = new TextEncoder().encode(process.env.SECRET_KEY);

export const verifyJWT = async (req: Request, res: Response, next: NextFunction) => {
    const access_token = req.cookies.access_token;

    if (!access_token) {
        return sendError(401, "Not authenticated", res);
    }

    try {
        const { payload }: { payload: { userId: string }} = await jwtVerify(access_token, secret, {
            algorithms: ["HS256"]
        })

        
        const user = await prisma.user.findUnique({
            where: {
                id: payload.userId
            },
            select: {
                username: true,
                id: true
            }
        })
        
        if(!user) {
            return sendError(401, "Not authenticated", res)
        }

        req.user = { userId: user.id, username: user.username };
        next();
    } catch(error) {
        // default internal server error
        let status = 500;
        let message = "Internal server error";

        if(error instanceof errors.JWTExpired) {
            status = 401
            message = "Token expired"
        } else if(error instanceof errors.JOSEError) {
            status = 401;
            message = "Invalid token"
        }

        // Expired/invalid tokens are expected, only log unexpected failures
        if(status === 500) {
            console.error("Failed to verify JWT", error);
        }

        return sendError(status, message, res)
    }   
}

// Checks that the profile in the URL belongs to the logged in user, then attaches it to the request.
// Must run after verifyJWT, on a path that contains :profileId
export const verifyProfile = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.userId;
    const profileId = String(req.params.profileId);

    try {
        const profile = await prisma.profile.findFirst({
            where: {
                id: profileId,
                userId: userId
            },
            select: {
                id: true,
                name: true
            }
        });

        // Same response whether the profile doesn't exist or belongs to someone else
        if(!profile) {
            return sendError(404, "Profile not found", res);
        }

        req.profile = profile;
        next();
    } catch(error) {
        console.error("Failed to verify profile", error);
        return sendError(500, "Internal server error", res);
    }
}

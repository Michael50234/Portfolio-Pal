import express from "express";

import prisma from "../prismaClient";
import { checkPassword, createJWT, hashPassword } from "../utilities/auth";
import sendError from "../utilities/error";
import { loginSchema, registerSchema } from "../validation/authSchemas";

const authRouter = express.Router();

authRouter.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse({
        username: req.body.username,
        password: req.body.password
    })

    if(!parsed.success) {
        return sendError(401, "Bad request", res);
    }

    const { username, password } = parsed.data;

    // Authenticate User
    let user;
    try {
        user = await prisma.user.findUnique({
            where: {
                username: username
            }
        });

        if(!user) {
            return sendError(404, "User does not exist", res)
        }
    } catch (err) {
        console.error("POST /auth/login failed:", err);
        return sendError(500, "Internal server error", res)
    }

    try {
        const isValid = await checkPassword(password, user.password)
    
        if(!isValid) {
            return sendError(401, "Username or password incorrect", res)
        }
    
        // Issue JWT token
        const token = await createJWT(user.id)
        res.cookie('access_token', token, {
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            maxAge: 60 * 1000 * 30,
            path: '/'
        });
    
        return res.sendStatus(204);
    } catch(error) {
        console.error("Internal server error", error);
        sendError(500, "Internal server error", res);
    }
})

authRouter.post('/signup', async (req, res) => {
    const parsed = registerSchema.safeParse({
        username: req.body.username,
        password: req.body.password
    })

    if(!parsed.success) {
        return sendError(401, "Bad request", res);
    }

    const { username, password } = parsed.data;

    try {
        const hashedPassword = await hashPassword(password);

        const existingUser = await prisma.user.findUnique({
            where: {
                username: username
            }
        });

        if(existingUser) {
            return sendError(409,  "Username already taken", res)
        }
        const user = await prisma.user.create({
            data: {
                username: username,
                password: hashedPassword,
            }
        });

        // Issue JWT token
        const token = await createJWT(user.id);
        res.cookie('access_token', token, {
            httpOnly: true,
            secure: true,
            sameSite: "lax", 
            maxAge: 1000 * 60 * 30,
            path: "/"
        });

        return res.sendStatus(204);
    } catch (err) {
        console.error("Internal server error", err);
        return sendError(500,  "Internal server error", res)
    }  
})

authRouter.post("/logout", async (req, res) => {
    res.clearCookie('access_token', {
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            maxAge: 60 * 1000 * 30,
            path: '/'
    })

    return res.sendStatus(200);
})

export default authRouter;

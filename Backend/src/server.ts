import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser"

import authRouter from "./routers/auth";
import { verifyJWT, verifyProfile } from "./middleware";
import { stocksRouter } from "./routers/stocks";
import { tradesRouter } from "./routers/trades";
import { userRouter } from "./routers/user";
import { watchListRouter } from "./routers/watchList";
import redisClient from "./redisClient";
import { cashRouter } from "./routers/cash";
import { portfolioRouter } from "./routers/portfolio";
import { profilesRouter } from "./routers/profiles";

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser())

app.use("/auth", authRouter);

app.use(verifyJWT);

app.use("/stocks", stocksRouter);
app.use("/user", userRouter);
app.use("/profiles", profilesRouter);

// The routes below are for profiles, so check that a profile belongs to the user first
app.use("/profiles/:profileId", verifyProfile);

app.use("/profiles/:profileId/trades", tradesRouter);
app.use("/profiles/:profileId/watch-list", watchListRouter);
app.use("/profiles/:profileId/cash", cashRouter);
app.use("/profiles/:profileId/portfolio", portfolioRouter);

// Connect redis client to redis database
await redisClient.connect();
app.listen(process.env.PORT);
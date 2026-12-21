import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import errorHandler from "./middlewares/error.middleware.js";
import authRouter from "./modules/auth/auth.route.js"
import songRouter from "./modules/song/song.route.js"

const app = express();

app.use(cors());
app.use(express.json())
app.use(cookieParser())

app.use("/health", (_req, res) => res.json({ status: "ok" }))

app.use("/api/auth", authRouter)
app.use("/api/song", songRouter)

app.use(errorHandler)

export default app;
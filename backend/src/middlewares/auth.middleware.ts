import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

const verifyToken = asyncHandler(async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const token =
        req.cookies?.accessToken ||
        req.header("Authorization")?.replace("Bearer ", "");

    if (!token) throw new ApiError(401, "Not authorized");

    try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!) as { userId: string };
        req.userId = decoded.userId;
        next();
    } catch {
        throw new ApiError(401, "Invalid or expired token");
    }
});

export default verifyToken;


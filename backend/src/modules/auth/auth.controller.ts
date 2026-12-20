import { Request, Response } from "express"
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiError from "../../utils/ApiError.js";
import { User } from "../../models/user.model.js";
import { registerSchema } from "./auth.schema.js";

const generateAccessToken = (userId: string): string => {
    return jwt.sign(
        { userId },
        process.env.ACCESS_TOKEN_SECRET!,
        { expiresIn: "7d" }
    )
}

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: 7 * 24 * 60 * 60 * 1000
}

const registerUser = asyncHandler(async (req: Request, res: Response) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
        throw new ApiError(400, parsed.error.issues[0]?.message || "Invalid input")
    }

    const { name, email, password } = parsed.data;

    // check if the user already exists or not
    const existingUser = await User.findOne({ email })
    if (existingUser) throw new ApiError(400, "User already exists. Please login")

    //i needed to sanitize data but as u said mongo handles it then its okay!

    //hashing password
    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await User.create({
        name,
        email,
        password: hashedPassword
    })

    const accessToken = generateAccessToken(user._id.toString())

    res.status(201).cookie("accessToken", accessToken, cookieOptions).json({
        success: true,
        message: "User created successfully",
        user: { id: user._id, name: user.name, email: user.email },
    });
})

export {
    registerUser
}
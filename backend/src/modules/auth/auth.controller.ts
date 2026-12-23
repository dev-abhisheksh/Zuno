import { Request, Response } from "express"
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiError from "../../utils/ApiError.js";
import { User } from "../../models/user.model.js";
import { loginSchema, registerSchema } from "./auth.schema.js";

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

const loginUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
        throw new ApiError(400, parsed.error.issues[0]?.message || "Invalid data")
    }

    const { email, password } = parsed.data;

    const existingUser = await User.findOne({ email })
    if (!existingUser || !existingUser.password) throw new ApiError(404, "user not found, Please register")

    const isPasswordValid = await bcrypt.compare(password, existingUser.password)
    if (!isPasswordValid) throw new ApiError(400, "Invalid email or password");

    const accessToken = generateAccessToken(existingUser._id.toString());

    res.status(200).cookie("accessToken", accessToken, cookieOptions).json({
        success: true,
        message: "Logged in successfully",
        user: { id: existingUser._id, name: existingUser.name, email: existingUser.email },
    });
})

const getMe = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const user = await User.findById(req.userId).select("-password -__v -updatedAt");
    if (!user) throw new ApiError(404, "User not found");

    res.status(200).json({
        success: true,
        user,
    });
});

export {
    registerUser,
    loginUser,
    getMe
}
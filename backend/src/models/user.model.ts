import mongoose, { Schema, InferSchemaType } from "mongoose";

const userSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String
    },

    avatar: {
        type: String
    },

    googleId: {
        type: String,
        unique: true,
        sparse: true
    },

    authProvider: {
        type: String,
        enum: ["local", "google"],
        default: "local"
    }

}, { timestamps: true });

export type IUser = InferSchemaType<typeof userSchema>;

export const User = mongoose.model("User", userSchema);
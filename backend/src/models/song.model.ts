import mongoose, { Schema, InferSchemaType } from "mongoose";

const songSchema = new Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        artist: {
            type: String,
            required: true,
            trim: true,
            index: true
        },

        genre: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            index: true
        },

        duration: {
            type: Number,
            required: true
        },

        audioUrl: {
            type: String,
            required: true
        },

        imageKitFileId: {
            type: String,
            required: true
        },

        coverUrl: {
            type: String
        },

        sourceUrl: {
            type: String,
            unique: true,
            sparse: true
        },

        addedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    { timestamps: true }
);


songSchema.index({ title: "text", artist: "text", genre: "text" });

export type ISong = InferSchemaType<typeof songSchema>;
export const Song = mongoose.model("Song", songSchema);

import mongoose, { Schema, InferSchemaType } from "mongoose";

const songInteractionSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    song: {
        type: Schema.Types.ObjectId,
        ref: "Song",
        required: true
    },

    type: {
        type: String,
        enum: ["like", "dislike"],
        required: true
    }

}, { timestamps: true })

songInteractionSchema.index({ user: 1, song: 1 }, { unique: true })

export type ISongInteraction = InferSchemaType<typeof songInteractionSchema>;
export const SongInteraction = mongoose.model("SongInteraction", songInteractionSchema)
import mongoose, { Schema, InferSchemaType } from "mongoose";

const listeningHistorySchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        song: {
            type: Schema.Types.ObjectId,
            ref: "Song",
            required: true,
        },

        playedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: false }
);

export type IListeningHistory = InferSchemaType<typeof listeningHistorySchema>;
export const ListeningHistory = mongoose.model("ListeningHistory", listeningHistorySchema);

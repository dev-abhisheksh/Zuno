import mongoose, { Schema, InferSchemaType } from "mongoose";

const playlistSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        trim: true
    },

    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    songs: [
        {
            type: Schema.Types.ObjectId,
            ref: "Song"
        }
    ]

}, { timestamps: true })

export type IPlaylist = InferSchemaType<typeof playlistSchema>;
export const Playlist = mongoose.model("Playlist", playlistSchema);
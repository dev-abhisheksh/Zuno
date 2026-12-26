// src/modules/songs/song.controller.ts
import { Request, Response } from "express";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiError from "../../utils/ApiError.js";
import { processAndUploadMusic } from "../../services/music.service.js";
import { Song } from "../../models/song.model.js";
import mongoose from "mongoose";
import { deleteFromImageKit } from "../../services/imagekit.service.js";
import { songImportQueue } from "../../queues/song.queue.js";

const uploadMusicManual = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.file) throw new ApiError(400, "Music file is required");

    const musicData = await processAndUploadMusic({
        buffer: req.file.buffer,
        fileName: req.file.originalname,
        mimeType: req.file.mimetype,
        overrides: { title: req.body?.title, artist: req.body?.artist, genre: req.body?.genre },
    });

    const song = await Song.create({ ...musicData, addedBy: req.userId });
    res.status(201).json({ success: true, message: "Music uploaded successfully", song });
});

const uploadSongFromUrl = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { sourceUrl } = req.body;
    if (!sourceUrl) throw new ApiError(400, "Valid sourceUrl is required");

    const existingSong = await Song.findOne({ sourceUrl: sourceUrl.trim() });
    if (existingSong) {
        res.status(200).json({
            message: "Song already exists",
            song: existingSong
        })
        return
    }

    const job = await songImportQueue.add("import-track", {
        sourceUrl: sourceUrl.trim(),
        userId: req.userId!
    })

    res.status(202).json({
        success: true,
        message: "Import queued",
        jobId: job.id,
    });
})

const getImportStatus = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const job = await songImportQueue.getJob(req.params.jobId as string);
    if (!job) throw new ApiError(404, "Import job not found");

    const state = await job.getState()
    res.status(200).json({
        success: true,
        jobId: job.id,
        state,
        result: job.returnvalue,
        failedReason: job.failedReason
    })
})

const getAllMusic = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { q, genre } = req.params;
    const filter: Record<string, unknown> = {};

    if (q && typeof q === "string") {
        filter.$or = [
            { title: { $regex: q, $options: "i" } },
            { artist: { $regex: q, $options: "i" } },
            { genre: { $regex: q, $options: "i" } }
        ]
    }

    if (genre && typeof genre === "string") {
        filter.genre = genre.toLocaleLowerCase()
    }

    const songs = await Song.find(filter)
        .sort({ createdAt: -1 })

    res.status(200).json({
        success: true,
        count: songs.length,
        songs
    })
})

const getSongById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { songId } = req.params;

    if (typeof songId !== "string" || !mongoose.Types.ObjectId.isValid(songId)) {
        throw new ApiError(400, "Invalid song ID");
    }

    const song = await Song.findById(songId);
    if (!song) throw new ApiError(404, "Song not found");

    res.status(200).json({
        success: true,
        song
    })
})

const deleteSong = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { songId } = req.params;
    if (typeof songId !== "string" || !mongoose.Types.ObjectId.isValid(songId)) {
        throw new ApiError(400, "Invalid songId")
    }

    const song = await Song.findOne({ _id: songId })
    if (!song) throw new ApiError(404, "Song not found")

    if (song.addedBy.toString() !== req.userId) {
        throw new ApiError(403, "You are not authorized to delete this song");
    }

    await deleteFromImageKit(song.imageKitFileId);
    await song.deleteOne();

    res.status(200).json({
        success: true,
        message: "Song deleted successfully"
    })
})

export {
    uploadMusicManual,
    getAllMusic,
    getSongById,
    deleteSong,
    uploadSongFromUrl,
    getImportStatus
}
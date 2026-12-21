// src/modules/songs/song.controller.ts
import { Request, Response } from "express";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiError from "../../utils/ApiError.js";
import { processAndUploadMusic } from "../../services/music.service.js";
import { Song } from "../../models/song.model.js";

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


export {
    uploadMusicManual
}
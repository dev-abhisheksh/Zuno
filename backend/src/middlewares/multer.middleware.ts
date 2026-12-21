import multer from "multer";
import ApiError from "../utils/ApiError.js";

export const uploadAudio = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 25 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (file.mimetype.startsWith("audio/")) cb(null, true);
        else cb(new ApiError(400, "Only audio files are allowed"));
    },
});

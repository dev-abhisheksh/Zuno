import express from "express";
import verifyToken from "../../middlewares/auth.middleware.js";
import { uploadAudio } from "../../middlewares/multer.middleware.js";
import { deleteSong, getAllMusic, getImportStatus, getSongById, uploadMusicManual, uploadSongFromUrl } from "./song.controller.js";


const router = express.Router();

// Fixed route order in song.route.ts
router.get("/", getAllMusic);
router.get("/import/:jobId", verifyToken, getImportStatus); // Must be above /:songId!
router.get("/:songId", getSongById);

// Protected Routes
router.post("/manual", verifyToken, uploadAudio.single("music"), uploadMusicManual);
router.post("/import", verifyToken, uploadSongFromUrl);
router.delete("/:songId", verifyToken, deleteSong);



export default router;

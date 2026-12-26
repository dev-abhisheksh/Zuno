import express from "express";
import verifyToken from "../../middlewares/auth.middleware.js";
import { uploadAudio } from "../../middlewares/multer.middleware.js";
import { deleteSong, getAllMusic, getImportStatus, getSongById, uploadMusicManual, uploadSongFromUrl } from "./song.controller.js";


const router = express.Router();

router.get("/", getAllMusic);
router.get("/:songId", getSongById);

//Protected Routes
router.post("/manual", verifyToken, uploadAudio.single("music"), uploadMusicManual);
router.delete("/:songId", verifyToken, deleteSong);
router.post("/import", verifyToken, uploadSongFromUrl);
router.get("/import/:jobId", verifyToken, getImportStatus);


export default router;

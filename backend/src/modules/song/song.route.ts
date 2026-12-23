import express from "express";
import verifyToken from "../../middlewares/auth.middleware.js";
import { uploadAudio } from "../../middlewares/multer.middleware.js";
import { deleteSong, getAllMusic, getSongById, uploadMusicManual } from "./song.controller.js";


const router = express.Router();

router.get("/", getAllMusic);
router.get("/:songId", getSongById);

//Protected Routes
router.post("/manual", verifyToken, uploadAudio.single("music"), uploadMusicManual);
router.delete("/:songId", verifyToken, deleteSong);

export default router;

import express from "express";
import verifyToken from "../../middlewares/auth.middleware.js";
import { uploadAudio } from "../../middlewares/multer.middleware.js";
import { uploadMusicManual } from "./song.controller.js";


const router = express.Router();

router.post("/manual", verifyToken, uploadAudio.single("music"), uploadMusicManual);

export default router;

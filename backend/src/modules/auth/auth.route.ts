import express from "express";

import { getMe, loginUser, registerUser } from "./auth.controller.js"
import verifyToken from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected routes
router.get("/me", verifyToken, getMe)

export default router;
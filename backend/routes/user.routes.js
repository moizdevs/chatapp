import express from "express";
import { signup, login, updateProfile, authCheck } from "../controllers/user.controller.js";
import { isAuthenticated } from "../middlewares/isAuthenticated.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.put("/update-profile", isAuthenticated, updateProfile);
router.get("/check-auth", isAuthenticated, authCheck);

export default router;
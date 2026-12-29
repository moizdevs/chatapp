import express from "express";
import { getAllUsers, sendMessage, getMessages, markMessagesAsSeen } from "../controllers/message.controller.js";
import { isAuthenticated } from "../middlewares/isAuthenticated.js";

const router = express.Router();

router.get("/users", isAuthenticated, getAllUsers);
router.post("/send/:id", isAuthenticated, sendMessage);
router.get("/:id", isAuthenticated, getMessages);
router.get("/mark/:id", isAuthenticated, markMessagesAsSeen);

export default router;
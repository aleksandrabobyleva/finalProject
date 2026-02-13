import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import {
  getMessages,
  getChatInfo,
  getUserChats,
} from "../controllers/messageController.js";

const router = Router();

router.post("/get_chat", authMiddleware, getChatInfo);
router.get("/get_messages/:username", authMiddleware, getMessages);
router.get("/get_user_chats", authMiddleware, getUserChats);

export default router;

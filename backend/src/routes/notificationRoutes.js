import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import {
  getUserNotifications,
  deleteNotification,
  deleteAllNotifications,
} from "../controllers/notificationController.js";

const router = express.Router();

// Получение всех уведомлений пользователя
router.get("/", authMiddleware, getUserNotifications);

// Удаление всех уведомлений (ВАЖНО: до /:notificationId)
router.delete("/delete/all", authMiddleware, deleteAllNotifications);

// Удаление конкретного уведомления
router.delete("/:notificationId", authMiddleware, deleteNotification);
import { markAllNotificationsRead } from "../controllers/notificationController.js";

router.post("/mark-read", authMiddleware, markAllNotificationsRead);

export default router;

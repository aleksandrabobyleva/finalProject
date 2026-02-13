import express from "express";
import {
  getUserProfile,
  updateUserProfile,
  searchUsers,
  addUserToSearch,
  followUser,
  unfollowUser,
  getAuthentificatedUser,
} from "../controllers/userController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import { ifFollowed } from "../middlewares/followMiddleware.js";
import { uploadImageMiddleware } from "../middlewares/multer.js";
import { clearSearchHistory } from "../controllers/userController.js";

const router = express.Router();

// Получение профиля аутентифицированного пользователя
router.get("/get/me", authMiddleware, getAuthentificatedUser);

// Поиск пользователей по части username
router.get("/search/:username", authMiddleware, searchUsers);

//  Получение профиля пользователя по username
router.get("/:username", authMiddleware, getUserProfile);

// Добавление пользователя в историю поиска

router.post("/add-to-search", authMiddleware, addUserToSearch);

// Обновление профиля пользователя
router.post(
  "/:username/edit",
  authMiddleware,
  uploadImageMiddleware,
  updateUserProfile,
);

//  Подписка на пользователя
router.post("/follow/:username", authMiddleware, ifFollowed, followUser);

// Отписка от пользователя
router.delete("/unfollow/:username", authMiddleware, ifFollowed, unfollowUser);

router.delete("/search/clear", authMiddleware, clearSearchHistory);

export default router;

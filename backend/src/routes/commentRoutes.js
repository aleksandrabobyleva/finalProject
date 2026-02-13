import { Router } from "express";
import {
  addComment,
  likeComment,
  unLikeComment,
  deleteComment,
} from "../controllers/commentController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/add/:postId", authMiddleware, addComment);
router.delete("/:commentId", authMiddleware, deleteComment);

router.post("/like/:commentId", authMiddleware, likeComment);
router.delete("/unlike/:commentId", authMiddleware, unLikeComment);

export default router;

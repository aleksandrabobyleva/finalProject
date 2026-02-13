import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import { uploadImagesMiddleware } from "../middlewares/multer.js";

import {
  createPost,
  updatePost,
  deletePost,
  getPostById,
  getPostComments,
  likePost,
  unLikePost,
  getFollowedPosts,
  getAllPosts,
  getFeed,
  getUserPosts,
  explorePosts,
} from "../controllers/postController.js";

const router = express.Router();

router.post("/create", authMiddleware, uploadImagesMiddleware, createPost);

router.post("/explore", authMiddleware, explorePosts);

router.get("/get/followed", authMiddleware, getFollowedPosts);
router.get("/get/all", authMiddleware, getAllPosts);
router.get("/get/feed", authMiddleware, getFeed);

router.get("/get/:postId/comments", authMiddleware, getPostComments);

router.get("/get/:username", authMiddleware, getUserPosts);

router.post("/like/:postId", authMiddleware, likePost);
router.delete("/unlike/:postId", authMiddleware, unLikePost);

router.patch("/:postId", authMiddleware, updatePost);
router.delete("/:postId", authMiddleware, deletePost);

router.get("/:postId", authMiddleware, getPostById);

export default router;

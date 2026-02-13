import Post from "../models/postModel.js";
import User from "../models/userModel.js";
import Like from "../models/likeModel.js";
import Notification from "../models/notificationModel.js";
import Comment from "../models/commentModel.js";
import mongoose from "mongoose";

// ---------------- ADD COMMENT ----------------

export const addComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content } = req.body;

    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    if (!content?.trim())
      return res.status(400).json({ message: "Comment is required" });

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const c = await Comment.create({
      post: post._id,
      author: req.user.userId,
      content_comment: content.trim(),
    });

    post.comments.push(c._id);
    await post.save();

    if (post.author.toString() !== req.user.userId.toString()) {
      const n = await Notification.create({
        user: post.author,
        sender: req.user.userId,
        post: post._id,
        type: "commented on your post",
        is_read: false,
      });

      await User.updateOne(
        { _id: post.author },
        { $push: { notifications: { $each: [n._id], $position: 0 } } },
      );
    }

    const populated = await Comment.findById(c._id)
      .populate("author", "username profile_image")
      .populate("likes", "user");

    return res.status(201).json({
      _id: populated._id,
      content: populated.content_comment,
      created_at: populated.created_at,
      like_count: populated.like_count ?? 0,
      isLikedByUser: false,
      isAuthor: true,
      author: {
        _id: populated.author._id,
        username: populated.author.username,
        profile_image: populated.author.profile_image,
      },
    });
  } catch (error) {
    console.error("addComment error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// ---------------- LIKE COMMENT ----------------

export const likeComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ message: "Invalid commentId" });
    }

    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    const exists = await Like.findOne({
      user: req.user.userId,
      comment: commentId,
    });
    if (exists) {
      return res.status(200).json({
        message: "Already liked",
        like_count: comment.like_count ?? 0,
      });
    }

    const receiver = await User.findById(comment.author);
    if (!receiver) return res.status(404).json({ message: "User not found" });

    const newLike = await Like.create({
      user: req.user.userId,
      comment: commentId,
    });

    const newNotification = await Notification.create({
      user: comment.author,
      sender: req.user.userId,
      comment: comment._id,
      type: "liked your comment",
    });

    comment.likes.push(newLike._id);
    comment.like_count = (comment.like_count ?? 0) + 1;
    await comment.save();

    receiver.notifications.push(newNotification._id);
    await receiver.save();

    return res.status(201).json({
      message: "Like for comment created successfully",
      like_count: comment.like_count,
    });
  } catch (error) {
    console.error("Error adding like to a comment: ", error);
    return res.status(500).json({ message: "Error adding like to a comment" });
  }
};

// ---------------- UNLIKE COMMENT ----------------

export const unLikeComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ message: "Invalid commentId" });
    }

    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    const like = await Like.findOne({
      user: req.user.userId,
      comment: comment._id,
    });
    if (!like) return res.status(404).json({ message: "Like not found" });

    await Like.deleteOne({ _id: like._id });

    comment.likes = comment.likes.filter(
      (likeId) => likeId.toString() !== like._id.toString(),
    );
    comment.like_count = Math.max(0, (comment.like_count ?? 0) - 1);
    await comment.save();

    return res.status(200).json({
      message: "Like deleted successfully",
      like_count: comment.like_count,
    });
  } catch (error) {
    console.error("Error unliking a comment: ", error);
    return res.status(500).json({ message: "Error unliking a comment" });
  }
};

// ---------------- DELETE COMMENT ----------------

export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ message: "Invalid commentId" });
    }

    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const comment = await Comment.findById(commentId).select("_id post author");
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    // only author can delete
    if (comment.author.toString() !== req.user.userId.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await Post.updateOne(
      { _id: comment.post },
      { $pull: { comments: comment._id } },
    );

    await Comment.deleteOne({ _id: comment._id });

    return res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Error deleting a comment: ", error);
    return res.status(500).json({ message: "Error deleting comment" });
  }
};

import User from "../models/userModel.js";
import Post from "../models/postModel.js";
import Like from "../models/likeModel.js";
import Comment from "../models/commentModel.js";
import Notification from "../models/notificationModel.js";
import cloudinary from "../config/cloudinary.js";
import mongoose from "mongoose";

const sanitizeUser = (user) => {
  const { password, email, ...safeUser } = user.toObject();
  return safeUser;
};

const buildFeedPost = async (postDoc, meId) => {
  const post = postDoc.toObject();

  const isAuthor = post.author?._id?.toString() === meId.toString();

  const isLikedByUser = Array.isArray(post.likes)
    ? post.likes.some((like) => {
        const likeUserId =
          typeof like?.user === "object" ? like.user?._id : like?.user;
        return likeUserId?.toString() === meId.toString();
      })
    : false;

  const isAuthorFollowedByUser = Array.isArray(post.author?.followers)
    ? post.author.followers.some((f) => f.toString() === meId.toString())
    : false;

  const commentCount = await Comment.countDocuments({ post: post._id });

  const images =
    Array.isArray(post.images) && post.images.length
      ? post.images
      : post.image
        ? [post.image]
        : [];

  return {
    _id: post._id,

    image: post.image || images[0] || "",

    images,

    content: post.content,
    like_count: post.like_count ?? 0,
    created_at: post.created_at,

    author: {
      _id: post.author?._id,
      username: post.author?.username,
      profile_image: post.author?.profile_image,
    },

    isAuthor,
    isLikedByUser,
    isAuthorFollowedByUser,
    comment_count: commentCount,
  };
};

// ----------------- CREATE POST (up to 10 images) -----------------
export const createPost = async (req, res) => {
  try {
    const { content } = req.body;

    if (!req.user) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    if (!content?.trim()) {
      return res.status(400).json({ message: "Content is required" });
    }

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ message: "At least 1 image is required" });
    }

    if (files.length > 10) {
      return res.status(400).json({ message: "Maximum 10 images" });
    }

    const uploads = await Promise.all(
      files.map(async (f) => {
        const base64Image = `data:${f.mimetype};base64,${f.buffer.toString("base64")}`;
        const uploaded = await cloudinary.uploader.upload(base64Image, {
          folder: "posts",
          resource_type: "image",
        });
        return { url: uploaded.secure_url, id: uploaded.public_id };
      }),
    );

    const images = uploads.map((u) => u.url);
    const cloudinaryIds = uploads.map((u) => u.id);

    const post = new Post({
      author: user._id,
      content: content.trim(),
      images,
      image: images[0],
      cloudinary_ids: cloudinaryIds,
    });

    await post.save();

    user.posts.push(post._id);
    await user.save();

    return res.status(201).json({ message: "Post created successfully", post });
  } catch (error) {
    console.error("Error creating post:", error);
    return res
      .status(500)
      .json({ message: "Error creating post", error: error.message });
  }
};

// ----------------- GET POST BY ID -----------------
export const getPostById = async (req, res) => {
  try {
    const { postId } = req.params;
    if (!postId)
      return res.status(400).json({ message: "Post ID is required" });

    const post = await Post.findById(postId)
      .populate({ path: "author", select: "username profile_image followers" })
      .populate({ path: "likes", select: "user" })
      .select("-__v");

    if (!post) return res.status(404).json({ message: "Post not found" });

    const obj = post.toObject();

    if (!obj.images?.length && obj.image) obj.images = [obj.image];
    if (!obj.image && obj.images?.length) obj.image = obj.images[0];

    const isAuthor = obj.author?.username === req.user.username;

    const isLikedByUser = Array.isArray(obj.likes)
      ? obj.likes.some(
          (like) => like.user?.toString() === req.user.userId.toString(),
        )
      : false;

    const isAuthorFollowedByUser = Array.isArray(obj.author?.followers)
      ? obj.author.followers.some(
          (f) => f.toString() === req.user.userId.toString(),
        )
      : false;

    const commentsCount = await Comment.countDocuments({ post: postId });

    return res.status(200).json({
      ...obj,
      isAuthor,
      isLikedByUser,
      isAuthorFollowedByUser,
      comment_count: commentsCount,
    });
  } catch (error) {
    console.error("Error getting post by id: ", error);
    return res.status(500).json({
      message: "Error getting post by id",
      error: error.message,
    });
  }
};

// ----------------- GET COMMENTS -----------------
export const getPostComments = async (req, res) => {
  try {
    const { postId } = req.params;

    const comments = await Comment.find({ post: postId })
      .sort({ created_at: -1 })
      .populate("author", "username profile_image")
      .populate("likes", "user");

    const result = comments.map((c) => ({
      _id: c._id,
      content: c.content_comment,
      created_at: c.created_at,
      like_count: c.like_count ?? 0,

      isLikedByUser: c.likes.some((l) => l.user.toString() === req.user.userId),

      isAuthor: c.author._id.toString() === req.user.userId,

      author: {
        _id: c.author._id,
        username: c.author.username,
        profile_image: c.author.profile_image,
      },
    }));

    return res.status(200).json(result);
  } catch (err) {
    console.error("get comments error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
// ----------------- EXPLORE POSTS -----------------
export const explorePosts = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.body.limit) || 30, 60);
    const exclude = Array.isArray(req.body.exclude) ? req.body.exclude : [];

    const excludeIds = exclude
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));

    const query = excludeIds.length ? { _id: { $nin: excludeIds } } : {};

    const remainingCount = await Post.countDocuments(query);

    if (remainingCount === 0) {
      return res.status(200).json({ items: [], hasMore: false });
    }

    const sampleSize = Math.min(limit, remainingCount);

    const items = await Post.aggregate([
      { $match: query },
      { $sample: { size: sampleSize } },
      {
        $project: {
          image: 1,
          like_count: 1,
          commentsCount: { $size: { $ifNull: ["$comments", []] } },

          media_count: {
            $let: {
              vars: { imgs: { $ifNull: ["$images", []] } },
              in: {
                $cond: [
                  { $gt: [{ $size: "$$imgs" }, 0] },
                  { $size: "$$imgs" },
                  { $cond: [{ $ifNull: ["$image", false] }, 1, 0] },
                ],
              },
            },
          },
        },
      },
    ]);

    const hasMore = remainingCount > items.length;

    return res.status(200).json({ items, hasMore });
  } catch (error) {
    console.error("Error getting explore posts:", error);
    return res
      .status(500)
      .json({ message: "Error getting explore posts", error });
  }
};

// ----------------- LIKE POST -----------------
export const likePost = async (req, res) => {
  try {
    const { postId } = req.params;
    if (!postId)
      return res.status(400).json({ message: "Post ID is required" });

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const exists = await Like.findOne({ user: req.user.userId, post: postId });
    if (exists) return res.status(200).json({ message: "Already liked" });

    const receiver = await User.findById(post.author);
    if (!receiver) return res.status(404).json({ message: "User not found" });

    const newLike = await Like.create({ user: req.user.userId, post: postId });

    const newNotification = await Notification.create({
      user: post.author,
      sender: req.user.userId,
      post: postId,
      type: "liked your post",
    });

    post.likes.push(newLike._id);
    post.like_count += 1;
    await post.save();

    receiver.notifications.push(newNotification._id);
    await receiver.save();

    return res.status(201).json({
      message: "Post liked successfully",
      like_count: post.like_count,
    });
  } catch (error) {
    console.error("Error liking post:", error);
    return res.status(500).json({ message: "Error liking post", error });
  }
};

// ----------------- UNLIKE POST -----------------
export const unLikePost = async (req, res) => {
  try {
    const { postId } = req.params;
    if (!postId)
      return res.status(400).json({ message: "Post ID is required" });

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const like = await Like.findOne({ user: req.user.userId, post: post._id });
    if (!like) return res.status(404).json({ message: "Like not found" });

    await Like.deleteOne({ _id: like._id });

    post.likes = post.likes.filter((l) => !l.equals(like._id));
    post.like_count = Math.max(0, post.like_count - 1);
    await post.save();

    return res.status(200).json({
      message: "Post unliked successfully",
      like_count: post.like_count,
    });
  } catch (error) {
    console.error("Error unliking post:", error);
    return res.status(500).json({ message: "Error unliking post", error });
  }
};

// ----------------- GET FOLLOWED POSTS -----------------
export const getFollowedPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 6;

    const me = await User.findById(req.user.userId).select("_id followings");
    if (!me) return res.status(404).json({ message: "User not found" });

    const posts = await Post.find({ author: { $in: me.followings } })
      .populate({ path: "author", select: "username profile_image followers" })
      .populate({ path: "likes", select: "user" })
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-__v");

    const items = await Promise.all(posts.map((p) => buildFeedPost(p, me._id)));
    return res.status(200).json(items);
  } catch (error) {
    console.error("Error fetching followed posts:", error);
    return res
      .status(500)
      .json({ message: "Error fetching followed posts", error });
  }
};

// ----------------- GET ALL POSTS -----------------
export const getAllPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;

    const me = await User.findById(req.user.userId).select("_id");
    if (!me) return res.status(404).json({ message: "User not found" });

    const posts = await Post.find()
      .populate({ path: "author", select: "username profile_image followers" })
      .populate({ path: "likes", select: "user" })
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-__v");

    const items = await Promise.all(posts.map((p) => buildFeedPost(p, me._id)));
    return res.status(200).json(items);
  } catch (error) {
    console.error("Error fetching all posts:", error);
    return res.status(500).json({ message: "Error fetching all posts", error });
  }
};

// ----------------- GET FEED -----------------
export const getFeed = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 10;
    const skip = (page - 1) * limit;

    const me = await User.findById(req.user.userId).select("_id followings");
    if (!me) return res.status(404).json({ message: "User not found" });

    const followings = me.followings || [];

    const followedCount = await Post.countDocuments({
      author: { $in: followings },
    });

    let followedPosts = [];
    let otherPosts = [];

    if (skip < followedCount) {
      const takeFromFollowed = Math.min(limit, followedCount - skip);

      followedPosts = await Post.find({ author: { $in: followings } })
        .populate({
          path: "author",
          select: "username profile_image followers",
        })
        .populate({ path: "likes", select: "user" })
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(takeFromFollowed)
        .select("-__v");

      const remaining = limit - followedPosts.length;
      if (remaining > 0) {
        const alreadyTakenFromOther = Math.max(0, skip - followedCount);

        otherPosts = await Post.find({ author: { $nin: followings } })
          .populate({
            path: "author",
            select: "username profile_image followers",
          })
          .populate({ path: "likes", select: "user" })
          .sort({ created_at: -1 })
          .skip(alreadyTakenFromOther)
          .limit(remaining)
          .select("-__v");
      }
    } else {
      const skipOther = skip - followedCount;

      otherPosts = await Post.find({ author: { $nin: followings } })
        .populate({
          path: "author",
          select: "username profile_image followers",
        })
        .populate({ path: "likes", select: "user" })
        .sort({ created_at: -1 })
        .skip(skipOther)
        .limit(limit)
        .select("-__v");
    }

    const combined = [...followedPosts, ...otherPosts];

    const items = await Promise.all(
      combined.map((p) => buildFeedPost(p, me._id)),
    );

    const otherCount = await Post.countDocuments({
      author: { $nin: followings },
    });
    const total = followedCount + otherCount;

    const hasMore = page * limit < total;

    return res.status(200).json({ items, hasMore, page });
  } catch (error) {
    console.error("Error fetching feed:", error);
    return res.status(500).json({ message: "Error fetching feed", error });
  }
};

// ----------------- GET USER POSTS   -----------------
export const getUserPosts = async (req, res) => {
  try {
    const { username } = req.params;
    if (!username)
      return res.status(400).json({ message: "Username is required" });

    const user = await User.findOne({ username }).select("_id");
    if (!user) return res.status(404).json({ message: "User not found" });

    const posts = await Post.find({ author: user._id })
      .sort({ created_at: -1 })
      .select("_id image images like_count comments created_at");

    const items = posts.map((p) => {
      const images =
        Array.isArray(p.images) && p.images.length
          ? p.images
          : p.image
            ? [p.image]
            : [];

      return {
        _id: p._id,
        image: p.image || images[0] || "",
        like_count: p.like_count ?? 0,
        comment_count: p.comments?.length ?? 0,
        created_at: p.created_at,

        media_count: images.length,
      };
    });

    return res.status(200).json(items);
  } catch (error) {
    console.error("Error fetching user posts:", error);
    return res
      .status(500)
      .json({ message: "Error fetching user posts", error });
  }
};

// ----------------- UPDATE POST -----------------
export const updatePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content } = req.body;

    if (!postId)
      return res.status(400).json({ message: "Post ID is required" });

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.author.toString() !== req.user.userId.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (typeof content === "string") {
      const trimmed = content.trim();
      if (!trimmed)
        return res.status(400).json({ message: "Content is required" });
      post.content = trimmed;
    }

    const files = req.files || [];
    if (files.length) {
      if (files.length > 10) {
        return res.status(400).json({ message: "Maximum 10 images" });
      }

      if (Array.isArray(post.cloudinary_ids) && post.cloudinary_ids.length) {
        await Promise.all(
          post.cloudinary_ids.map((publicId) =>
            cloudinary.uploader.destroy(publicId).catch(() => null),
          ),
        );
      }

      const uploads = await Promise.all(
        files.map(async (f) => {
          const base64Image = `data:${f.mimetype};base64,${f.buffer.toString("base64")}`;
          const uploaded = await cloudinary.uploader.upload(base64Image, {
            folder: "posts",
            resource_type: "image",
          });
          return { url: uploaded.secure_url, id: uploaded.public_id };
        }),
      );

      const images = uploads.map((u) => u.url);
      const cloudinaryIds = uploads.map((u) => u.id);

      post.images = images;
      post.image = images[0] || "";
      post.cloudinary_ids = cloudinaryIds;
    }

    await post.save();

    return res.status(200).json({ message: "Post updated successfully", post });
  } catch (error) {
    console.error("Error updating post:", error);
    return res
      .status(500)
      .json({ message: "Error updating post", error: error.message });
  }
};

// ----------------- DELETE POST -----------------
export const deletePost = async (req, res) => {
  try {
    const { postId } = req.params;

    if (!postId)
      return res.status(400).json({ message: "Post ID is required" });

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.author.toString() !== req.user.userId.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (Array.isArray(post.cloudinary_ids) && post.cloudinary_ids.length) {
      await Promise.all(
        post.cloudinary_ids.map((publicId) =>
          cloudinary.uploader.destroy(publicId).catch(() => null),
        ),
      );
    }

    await Like.deleteMany({ post: post._id });
    await Comment.deleteMany({ post: post._id });
    await Notification.deleteMany({ post: post._id }).catch(() => null);

    await User.updateOne({ _id: post.author }, { $pull: { posts: post._id } });

    await Post.deleteOne({ _id: post._id });

    return res.status(200).json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Error deleting post:", error);
    return res
      .status(500)
      .json({ message: "Error deleting post", error: error.message });
  }
};

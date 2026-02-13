import User from "../models/userModel.js";
import cloudinary from "../config/cloudinary.js";
import Notification from "../models/notificationModel.js";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

dotenv.config();

// Получение аутентифицированного пользователя
export const getAuthentificatedUser = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Token is invalid or expired" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findOne({ username: decoded.username })
      .select("-password -notifications")
      .populate("search", "username profile_image");

    const unread = await Notification.countDocuments({
      user: user._id,
      is_read: false,
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      ...user.toObject(),
      isOwner: true,
      isFollowedByOwner: false,
      post_count: user.posts.length,
      followings_count: user.followings.length,
      followers_count: user.followers.length,
      unread_notifications_count: unread,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching user profile", error });
  }
};

// Получение профиля пользователя по username
export const getUserProfile = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username }).select(
      "-password -notifications -search",
    );
    if (!user) return res.status(404).json({ message: "User not found" });

    const owner = req.user
      ? await User.findOne({ username: req.user.username })
      : null;

    const isOwner = owner ? user.username === owner.username : false;
    const isFollowedByOwner = owner
      ? owner.followings.some((f) => f.toString() === user._id.toString())
      : false;

    res.status(200).json({
      ...user.toObject(),
      isOwner,
      isFollowedByOwner,
      post_count: user.posts.length,
      followings_count: user.followings.length,
      followers_count: user.followers.length,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching user profile", error });
  }
};

// Обновление профиля пользователя
export const updateUserProfile = async (req, res) => {
  try {
    const { username } = req.params;
    const { bio, website, newUsername } = req.body;

    const user = await User.findOne({ username }).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    if (newUsername && newUsername !== username) {
      const exists = await User.findOne({ username: newUsername });
      if (exists)
        return res.status(400).json({ message: "Username already exists" });
      user.username = newUsername;
    }

    if (bio) user.bio = bio.slice(0, 150);
    if (website) user.bio_website = website.slice(0, 120);

    if (req.file) {
      const base64Image = `data:${
        req.file.mimetype
      };base64,${req.file.buffer.toString("base64")}`;
      const uploadedImage = await cloudinary.uploader.upload(base64Image, {
        folder: "profile_images",
        resource_type: "image",
      });
      user.profile_image = uploadedImage.secure_url;
    }

    const updatedUser = await user.save();
    res.status(200).json(updatedUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating profile", error });
  }
};

export const searchUsers = async (req, res) => {
  try {
    const { username } = req.params;
    const q = (username || "").trim();

    if (!q) return res.status(200).json([]);

    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const users = await User.aggregate([
      {
        $match: {
          username: { $regex: escaped, $options: "i" },
        },
      },
      {
        $addFields: {
          _exact: {
            $cond: [
              { $eq: [{ $toLower: "$username" }, q.toLowerCase()] },
              0,
              1,
            ],
          },

          _startsWith: {
            $cond: [
              {
                $regexMatch: {
                  input: "$username",
                  regex: `^${escaped}`,
                  options: "i",
                },
              },
              0,
              1,
            ],
          },

          _index: {
            $indexOfCP: [{ $toLower: "$username" }, q.toLowerCase()],
          },
        },
      },
      {
        $sort: {
          _exact: 1,
          _startsWith: 1,
          _index: 1,
          username: 1,
        },
      },
      {
        $project: {
          username: 1,
          profile_image: 1,
        },
      },
      { $limit: 20 },
    ]);

    res.status(200).json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error searching users" });
  }
};

// Добавление пользователя в историю поиска
export const addUserToSearch = async (req, res) => {
  try {
    const { username } = req.body;
    if (!username || !req.user)
      return res.status(400).json({ message: "Username required" });

    const user = await User.findById(req.user.userId);
    const searchedUser = await User.findOne({ username });
    if (!user || !searchedUser)
      return res.status(404).json({ message: "User not found" });

    const exists = user.search.some(
      (id) => id.toString() === searchedUser._id.toString(),
    );
    if (!exists) user.search.unshift(searchedUser._id);

    user.search = user.search.slice(0, 20);

    await user.save();
    res.status(200).json({ message: "User added to search successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error adding user to search results" });
  }
};

export const clearSearchHistory = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.search = [];
    await user.save();

    res.status(200).json({ message: "Search history cleared" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error clearing search history" });
  }
};

// Подписка на пользователя
export const followUser = async (req, res) => {
  try {
    const { targetUser: user, me, followed } = req;

    if (followed)
      return res.status(400).json({ message: "User is already followed" });

    user.followers.push(me._id);
    me.followings.push(user._id);

    const notification = await Notification.create({
      user: user._id,
      sender: me._id,
      type: "started following you",
    });

    user.notifications.push(notification._id);
    await me.save();
    await user.save();

    res.status(201).json({
      _id: user._id,
      profile_image: user.profile_image,
      username: user.username,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error following a user" });
  }
};

// Отписка от пользователя
export const unfollowUser = async (req, res) => {
  try {
    const { targetUser: user, me, followed } = req;

    if (!followed)
      return res.status(404).json({ message: "Following not found" });

    user.followers = user.followers.filter((f) => !f._id.equals(me._id));
    me.followings = me.followings.filter((f) => !f._id.equals(user._id));

    await me.save();
    await user.save();

    res.status(200).json({
      _id: user._id,
      profile_image: user.profile_image,
      username: user.username,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting following" });
  }
};

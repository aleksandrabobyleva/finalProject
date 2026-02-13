
import User from "../models/userModel.js";
import Chat from "../models/chatModel.js";
import Message from "../models/messageModel.js";

// Получение информации о чате
export const getChatInfo = async (req, res) => {
  try {
    const { username } = req.body;
    if (!username || !req.user) {
      return res.status(400).json({ message: "Receiver and sender must be provided" });
    }

    const receiver = await User.findOne({ username });
    if (!receiver) {
      return res.status(404).json({ message: "User not found" });
    }

    let chat = await Chat.findOne({
      $or: [
        { user1: req.user.userId, user2: receiver._id },
        { user1: receiver._id, user2: req.user.userId },
      ],
    })
      .select("-messages")
      .populate("user1", "profile_image username")
      .populate("user2", "profile_image username")
      .populate({
        path: "last_message",
        populate: { path: "author", select: "username profile_image" },
      });

    if (!chat) {
      chat = new Chat({ user1: req.user.userId, user2: receiver._id });
      await chat.save();
      await chat.populate("user1", "profile_image username");
      await chat.populate("user2", "profile_image username");
      await chat.populate({
        path: "last_message",
        populate: { path: "author", select: "username profile_image" },
      });
    }

    const modifiedChat = {
      ...chat.toObject(),
      receiver: chat.user1._id.toString() === req.user.userId.toString() ? chat.user2 : chat.user1,
    };

    res.status(200).json(modifiedChat);
  } catch (error) {
    console.error("Error getting chat:", error);
    res.status(500).json({ message: "Error getting chat" });
  }
};

// Получение сообщений чата
export const getMessages = async (req, res) => {
  try {
    const { username } = req.params;
    if (!username || !req.user) {
      return res.status(400).json({ message: "Receiver and sender must be provided" });
    }

    const receiver = await User.findOne({ username });
    if (!receiver) return res.status(404).json({ message: "User not found" });

    const chat = await Chat.findOne({
      $or: [
        { user1: req.user.userId, user2: receiver._id },
        { user1: receiver._id, user2: req.user.userId },
      ],
    }).populate({
      path: "messages",
      select: "content created_at sender receiver",
      populate: { path: "sender", select: "username profile_image" },
    });

    if (!chat || !chat.messages || chat.messages.length === 0) {
      return res.status(200).json([]);
    }

    res.status(200).json(chat.messages);
  } catch (error) {
    console.error("Error getting messages:", error);
    res.status(500).json({ message: "Error getting messages" });
  }
};

 
export const getUserChats = async (req, res) => {
  try {
    if (!req.user) return res.status(404).json({ message: "User not found" });

    const chats = await Chat.find({
      $or: [{ user1: req.user.userId }, { user2: req.user.userId }],
    })
      .populate("user1", "profile_image username")
      .populate("user2", "profile_image username")
      .populate({
        path: "last_message",
        populate: { path: "author", select: "username profile_image" },
      });

    res.status(200).json(chats);
  } catch (error) {
    console.error("Error getting user chats:", error);
    res.status(500).json({ message: "Error getting user chats" });
  }
};

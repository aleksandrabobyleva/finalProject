import Notification from "../models/notificationModel.js";
import User from "../models/userModel.js";

export const getUserNotifications = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const notifications = await Notification.find({ user: req.user.userId })
      .sort({ created_at: -1 })
      .populate([
        { path: "post", select: "image" },
        {
          path: "comment",
          populate: [{ path: "post", select: "image" }],
        },
        { path: "sender", select: "username profile_image" },
      ]);

    res.status(200).json(notifications);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ message: "Error fetching notifications" });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const { notificationId } = req.params;
    if (!notificationId) {
      return res.status(400).json({ message: "Notification Id is required" });
    }

    const notification = await Notification.findById(notificationId);
    if (!notification) return res.status(404).json({ message: "Not found" });

    if (notification.user.toString() !== req.user.userId.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await Notification.findByIdAndDelete(notificationId);

    await User.updateOne(
      { _id: req.user.userId },
      { $pull: { notifications: notificationId } },
    );

    res.status(200).json({ message: "Deleted", _id: notificationId });
  } catch (error) {
    console.error("Error deleting notification:", error);
    res.status(500).json({ message: "Error deleting notification" });
  }
};

export const deleteAllNotifications = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    await Notification.deleteMany({ user: user._id });

    user.notifications = [];
    await user.save();

    res.status(200).json({ message: "All notifications deleted" });
  } catch (error) {
    console.error("Error deleting notifications:", error);
    res.status(500).json({ message: "Error deleting notifications" });
  }
};

export const markAllNotificationsRead = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    await Notification.updateMany(
      { user: req.user.userId, is_read: false },
      { $set: { is_read: true } },
    );

    res.status(200).json({ message: "ok" });
  } catch (error) {
    console.error("Error marking notifications read:", error);
    res.status(500).json({ message: "Error marking notifications read" });
  }
};

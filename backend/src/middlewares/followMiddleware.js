import User from "../models/userModel.js";

export const ifFollowed = async (req, res, next) => {
  const { username } = req.params;
  if (!username) {
    res.status(400).json({ message: "Username is required" });
    return;
  }

  try {
    const user = await User.findOne({ username });
    const me = await User.findById(req.user.userId);

    if (!me || !user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    req.followed = user.followers.includes(me._id);
    req.me = me;
    req.targetUser = user;

    next();
  } catch (error) {
    next(error);
  }
};

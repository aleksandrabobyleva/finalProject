import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

export const authenticateSocket = async (socket, next) => {
  const token = socket.handshake.auth.token;

  if (!token) {
    return next(new Error("Access denied. Token not provided."));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return next(new Error("User not found."));
    }

    socket.user = user;
    next();
  } catch (error) {
    next(new Error("Invalid token."));
  }
};

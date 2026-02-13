import Message from "../models/messageModel.js";

// Загрузить сообщения и отправить через сокет
export const loadMessages = async (userId, targetUserId, socket) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: targetUserId },
        { sender: targetUserId, receiver: userId },
      ],
    }).sort({ created_at: 1 });

    socket.emit("loadMessages", messages);
  } catch (error) {
    console.error("Error loading messages:", error);
    socket.emit("error", { message: "Error loading messages" });
  }
};

// Отправить новое сообщение и уведомить участников через io
export const sendMessage = async (
  userId,
  targetUserId,
  messageText,
  roomId,
  io
) => {
  try {
    const message = new Message({
      sender: userId,
      receiver: targetUserId,
      content: messageText,
      created_at: new Date(),
    });

    await message.save();

    io.to(roomId).emit("receiveMessage", message);
  } catch (error) {
    console.error("Error sending message:", error);
  }
};

// Обработчик WebSocket для сообщений
export const messageSocketHandler = (socket, io) => {
  socket.on("joinRoom", ({ targetUserId }) => {
    const userId = socket.user._id.toString();
    const roomId = [userId, targetUserId].sort().join("_");
    socket.join(roomId);

    loadMessages(userId, targetUserId, socket);
  });

  socket.on("sendMessage", ({ targetUserId, messageText }) => {
    const userId = socket.user._id.toString();
    const roomId = [userId, targetUserId].sort().join("_");

    sendMessage(userId, targetUserId, messageText, roomId, io);
  });

  socket.on("disconnect", () => {
    console.log(
      `User disconnected: ${socket.user ? socket.user._id : "unknown"}`
    );
  });
};

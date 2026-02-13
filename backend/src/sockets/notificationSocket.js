export const notificationSocketHandler = (socket, io) => {
  if (!socket.user || !socket.user._id) {
    console.error("Socket user not found, cannot join notifications room");
    return;
  }

  const userId = socket.user._id.toString();
  const roomName = `notifications:${userId}`;

  socket.join(roomName);
  console.log(`User ${userId} joined notifications room`);

  socket.on("disconnect", () => {
    socket.leave(roomName);
    console.log(`User ${userId} disconnected and left notifications room`);
  });
};

// Отправка уведомления конкретному пользователю
export const emitNotification = (io, userId, notification) => {
  if (!userId) return;
  io.to(`notifications:${userId}`).emit("newNotification", notification);
};

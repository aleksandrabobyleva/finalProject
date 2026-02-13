import dotenv from "dotenv";
import events from "events";
import connectDB from "./src/config/db.js";
import http from "http";
import bodyParser from "body-parser";
import app from "./app.js";
import { Server } from "socket.io";
import { messageSocketHandler } from "./src/sockets/messageSocketHandler.js";
import { notificationSocketHandler } from "./src/sockets/notificationSocket.js";
import { authenticateSocket } from "./src/sockets/authenticateSocket.js";

dotenv.config();
events.EventEmitter.defaultMaxListeners = 15;

connectDB();

const PORT = process.env.PORT || 3300;
const server = http.createServer(app);

app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ limit: "10mb", extended: true }));

// WebSocket сервер
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.set("io", io);

io.use((socket, next) => {
  authenticateSocket(socket, next);
});

io.on("connection", (socket) => {
  console.log("Новое WebSocket соединение");

  messageSocketHandler(socket, io);
  notificationSocketHandler(socket, io);

  socket.on("disconnect", () => {
    console.log("Клиент отключился");
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server started at http://localhost:${PORT}`);
});

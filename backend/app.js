import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import errorHandler from "./src/middlewares/errorHandler.js";

import authRouter from "./src/routes/authRoutes.js";
import usersRouter from "./src/routes/userRoutes.js";
import postsRouter from "./src/routes/postRoutes.js";

import commentRouter from "./src/routes/commentRoutes.js";

import notificationsRouter from "./src/routes/notificationRoutes.js";
import messagesRouter from "./src/routes/messageRoutes.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/user", usersRouter);
app.use("/api/posts", postsRouter);
app.use("/api/comments", commentRouter);
app.use("/api/messages", messagesRouter);
app.use("/api/notifications", notificationsRouter);
app.get("/", (_req, res) => {
  res.send("index");
});

app.use((err, req, res, next) => {
  if (err.message === "Not allowed by CORS") {
    res.status(403).json({
      success: false,
      message: "CORS error: Origin not allowed",
    });
  } else {
    next(err);
  }
});

app.use(errorHandler);

export default app;

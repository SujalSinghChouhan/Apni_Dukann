require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const http = require("http");
const { Server } = require("socket.io");

const allowedOrigins = [
  "http://localhost:3000",
  "https://apnidukaaan.co.in",
  "https://www.apnidukaaan.co.in",
  "https://ad-fe.pages.dev",
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) callback(null, true);
    else callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
};

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: allowedOrigins, credentials: true } });

app.use(cors(corsOptions));
app.use(express.json());
app.use("/uploads", require("express").static(require("path").join(__dirname, "uploads")));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/products", require("./routes/products"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/otp", require("./routes/otp"));
app.use("/api/coupons", require("./routes/coupons"));
app.use("/api/reviews", require("./routes/reviews"));
app.use("/api/chat", require("./routes/chat"));
app.use("/api/upload", require("./routes/upload"));
app.use("/api/payment", require("./routes/payment"));

// Track online users
const onlineUsers = {};
const typingUsers = {};

io.on("connection", (socket) => {
  console.log("🔌 Socket connected:", socket.id);

  // User joins their chat room
  socket.on("join", ({ customerId, name, role }) => {
    socket.join(customerId);
    onlineUsers[customerId] = { socketId: socket.id, name, role, online: true };
    // Notify shopkeepers
    socket.broadcast.emit("user_online", { customerId, name, online: true });
  });

  // Shopkeeper joins admin room
  socket.on("join_admin", ({ shopkeeperId, name }) => {
    socket.join("admin_room");
    onlineUsers[shopkeeperId] = { socketId: socket.id, name, role: "shopkeeper", online: true };
    // Send list of online customers
    socket.emit("online_users", onlineUsers);
  });

  // Send message
  socket.on("send_message", ({ customerId, message }) => {
    // Send to customer room
    io.to(customerId).emit("receive_message", message);
    // Send to admin room (shopkeepers)
    io.to("admin_room").emit("receive_message", { ...message, customerId });
  });

  // Typing indicator
  socket.on("typing", ({ customerId, sender, isTyping }) => {
    typingUsers[customerId] = isTyping ? sender : null;
    io.to(customerId).emit("typing", { sender, isTyping });
    io.to("admin_room").emit("typing", { customerId, sender, isTyping });
  });

  // Read receipt
  socket.on("read", ({ customerId }) => {
    io.to(customerId).emit("messages_read");
    io.to("admin_room").emit("messages_read", { customerId });
  });

  // Disconnect
  socket.on("disconnect", () => {
    const user = Object.entries(onlineUsers).find(([, v]) => v.socketId === socket.id);
    if (user) {
      const [customerId] = user;
      onlineUsers[customerId].online = false;
      socket.broadcast.emit("user_online", { customerId, online: false });
    }
  });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected successfully");
    server.listen(process.env.PORT || 5002, "0.0.0.0", () =>
      console.log(`🚀 Apni Dukann backend running on http://localhost:${process.env.PORT || 5002}`)
    );
  })
  .catch((err) => console.error("❌ MongoDB connection failed:", err.message));

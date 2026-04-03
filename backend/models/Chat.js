const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  sender: { type: String }, // "user", "bot", "shopkeeper"
  senderName: { type: String },
  text: { type: String },
  type: { type: String, default: "text" }, // text, image, file, system
  fileUrl: { type: String, default: "" },
  read: { type: Boolean, default: false },
  time: { type: Date, default: Date.now },
});

const chatSchema = new mongoose.Schema({
  customerId: { type: String, required: true },
  customerName: { type: String },
  customerEmail: { type: String },
  messages: [messageSchema],
  status: { type: String, default: "bot" }, // bot, live, closed
  rating: { type: Number, default: 0 },
  ratingComment: { type: String, default: "" },
  isOnline: { type: Boolean, default: false },
  language: { type: String, default: "en" },
}, { timestamps: true });

module.exports = mongoose.model("Chat", chatSchema);

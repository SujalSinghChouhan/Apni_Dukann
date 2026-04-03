const express = require("express");
const router = express.Router();
const Chat = require("../models/Chat");
const Order = require("../models/Order");
const Coupon = require("../models/Coupon");

// Get or create chat session
router.get("/session/:customerId", async (req, res) => {
  try {
    let chat = await Chat.findOne({ customerId: req.params.customerId });
    if (!chat) {
      chat = await Chat.create({ customerId: req.params.customerId, customerName: req.query.name || "Guest", customerEmail: req.query.email || "" });
    }
    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all chats for shopkeeper/admin
router.get("/all", async (req, res) => {
  try {
    const chats = await Chat.find().sort({ updatedAt: -1 });
    res.json(chats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Save message
router.post("/message/:customerId", async (req, res) => {
  try {
    const { sender, senderName, text, type, fileUrl } = req.body;
    const chat = await Chat.findOneAndUpdate(
      { customerId: req.params.customerId },
      { $push: { messages: { sender, senderName, text, type: type || "text", fileUrl: fileUrl || "" } } },
      { new: true, upsert: true }
    );
    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Rate chat
router.put("/rate/:customerId", async (req, res) => {
  try {
    const { rating, ratingComment } = req.body;
    await Chat.findOneAndUpdate({ customerId: req.params.customerId }, { rating, ratingComment, status: "closed" });
    res.json({ message: "Rating saved" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark messages as read
router.put("/read/:customerId", async (req, res) => {
  try {
    await Chat.updateOne({ customerId: req.params.customerId }, { $set: { "messages.$[].read": true } });
    res.json({ message: "Marked as read" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Bot: get order status
router.get("/order-status/:customerId", async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.params.customerId }).sort({ createdAt: -1 }).limit(3);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Bot: get coupons
router.get("/coupons", async (req, res) => {
  try {
    const coupons = await Coupon.find({ active: true });
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

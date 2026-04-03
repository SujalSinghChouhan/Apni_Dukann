const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");

// Get notifications for shopkeeper
router.get("/:shopkeeperId", async (req, res) => {
  try {
    const notifs = await Notification.find({ shopkeeperId: req.params.shopkeeperId }).sort({ createdAt: -1 });
    res.json(notifs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark as read
router.put("/:id/read", async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { read: true });
    res.json({ message: "Marked as read" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  shopkeeperId: { type: String, required: true },
  orderId: { type: String },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("Notification", notificationSchema);

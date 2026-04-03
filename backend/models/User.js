const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["customer", "shopkeeper", "admin", "deliveryBoy"], default: "customer" },
  location: { type: String, default: "" },
  address: { type: String, default: "" },
  phone: { type: String, default: "" },
  cancelPenalty: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);

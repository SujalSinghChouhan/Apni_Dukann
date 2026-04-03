const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  customerId: { type: String, required: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  items: [
    {
      productId: String,
      productName: String,
      price: Number,
      quantity: Number,
      shopkeeperId: String,
      shopkeeperName: String,
      shopkeeperAddress: String,
    },
  ],
  total: { type: Number, required: true },
  status: { type: String, default: "placed" },
  deliveryAddress: { type: String, default: "" },
  phone: { type: String, default: "" },
  paymentMethod: { type: String, default: "cod" },
  deliveryBoyId: { type: String, default: "" },
  deliveryBoyName: { type: String, default: "" },
  deliveryCharge: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  couponCode: { type: String, default: "" },
  cancelledAfterPickup: { type: Boolean, default: false },
  penaltyCharge: { type: Number, default: 0 },
  timeline: [{
    status: String,
    time: { type: Date, default: Date.now },
    note: { type: String, default: "" },
  }],
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);

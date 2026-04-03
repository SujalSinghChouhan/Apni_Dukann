const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  description: { type: String },
  image: { type: String },
  images: [{ type: String }],
  category: { type: String },
  brand: { type: String },
  shopkeeperId: { type: String, required: true },
  shopkeeperName: { type: String, required: true },
  stock: { type: Number, default: 100 },
  rating: { type: Number, default: 4 },
  reviews: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);

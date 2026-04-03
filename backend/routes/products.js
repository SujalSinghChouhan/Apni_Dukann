const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const User = require("../models/User");

// Stats endpoint: total products, shopkeepers, categories
router.get("/stats", async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({});
    const totalShopkeepers = await User.countDocuments({ role: "shopkeeper" });
    const totalOrders = await require("../models/Order").countDocuments({});
    const categories = await Product.distinct("category");
    res.json({ totalProducts, totalShopkeepers, totalOrders, totalCategories: categories.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all products with pagination
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const category = req.query.category;
    const search = req.query.search;
    const sort = req.query.sort || "newest";

    const query = {};
    if (category && category !== "All") query.category = category;
    if (search) query.name = { $regex: search, $options: "i" };

    const sortObj = sort === "price_low" ? { price: 1 } : sort === "price_high" ? { price: -1 } : { createdAt: -1 };

    const total = await Product.countDocuments(query);
    const products = await Product.find(query).sort(sortObj).skip((page - 1) * limit).limit(limit);

    res.json({
      products,
      total,
      page,
      pages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get products by shopkeeper (must be before /:id)
router.get("/shopkeeper/:shopkeeperId", async (req, res) => {
  try {
    const products = await Product.find({ shopkeeperId: req.params.shopkeeperId });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single product by id
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add product (shopkeeper)
router.post("/", async (req, res) => {
  try {
    const { name, price, description, image, category, shopkeeperId, shopkeeperName } = req.body;
    const product = await Product.create({ name, price, description, image, category, shopkeeperId, shopkeeperName });
    res.json({ message: "Product added", product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update product
router.put("/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product updated", product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete product
router.delete("/:id", async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

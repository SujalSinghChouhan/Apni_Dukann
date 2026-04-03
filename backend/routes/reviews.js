const express = require("express");
const router = express.Router();
const Review = require("../models/Review");

// Add review
router.post("/", async (req, res) => {
  try {
    const { productId, customerId, customerName, rating, comment } = req.body;
    const existing = await Review.findOne({ productId, customerId });
    if (existing) {
      await Review.findByIdAndUpdate(existing._id, { rating, comment });
      return res.json({ message: "Review updated" });
    }
    await Review.create({ productId, customerId, customerName, rating, comment });
    res.json({ message: "Review added" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get reviews for a product
router.get("/:productId", async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId }).sort({ createdAt: -1 });
    const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 0;
    res.json({ reviews, avg, count: reviews.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

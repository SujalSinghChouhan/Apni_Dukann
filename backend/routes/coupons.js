const express = require("express");
const router = express.Router();
const Coupon = require("../models/Coupon");

// Apply coupon
router.post("/apply", async (req, res) => {
  try {
    const { code, orderTotal } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), active: true });
    if (!coupon) return res.status(404).json({ message: "Invalid or expired coupon" });
    if (orderTotal < coupon.minOrder) return res.status(400).json({ message: `Minimum order ₹${coupon.minOrder} required` });

    let discount = coupon.discountType === "percent"
      ? Math.min((orderTotal * coupon.discountValue) / 100, coupon.maxDiscount)
      : Math.min(coupon.discountValue, coupon.maxDiscount);

    discount = Math.round(discount);
    res.json({ discount, code: coupon.code, message: `🎉 Coupon applied! You saved ₹${discount}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all coupons (admin)
router.get("/", async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create coupon (admin)
router.post("/", async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.json({ message: "Coupon created", coupon });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete coupon (admin)
router.delete("/:id", async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ message: "Coupon deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Product = require("../models/Product");
const Notification = require("../models/Notification");
const User = require("../models/User");
const { sendOrderConfirmation, sendShopkeeperNotification, sendStatusUpdate } = require("../emailService");

// Helper: extract city from address
function extractCity(address) {
  if (!address) return "";
  const parts = address.split(",").map((p) => p.trim());
  return parts[parts.length - 2] || parts[parts.length - 1] || "";
}

// Place order
router.post("/", async (req, res) => {
  try {
    const { customerId, customerName, customerEmail, items, deliveryAddress, phone, paymentMethod, deliveryCharge, discount, couponCode } = req.body;

    const resolvedItems = await Promise.all(
      items.map(async (item) => {
        let product = null;
        let shopkeeper = null;
        try { product = await Product.findById(item.productId); } catch (e) {}
        try { if (product?.shopkeeperId) shopkeeper = await User.findById(product.shopkeeperId); } catch (e) {}
        return {
          productId: item.productId,
          quantity: item.quantity,
          productName: product?.name || item.name,
          price: Number(product?.price || item.price || 0),
          shopkeeperId: product?.shopkeeperId || "",
          shopkeeperName: product?.shopkeeperName || "",
          shopkeeperAddress: shopkeeper?.address || "",
        };
      })
    );

    const subtotal = resolvedItems.reduce((sum, i) => sum + (Number(i.price) * Number(i.quantity)), 0);
    const finalDeliveryCharge = subtotal >= 500 ? 0 : (deliveryCharge || 40);
    const finalDiscount = discount || 0;
    const total = subtotal + finalDeliveryCharge - finalDiscount;
    const order = await Order.create({ customerId, customerName, customerEmail, items: resolvedItems, total, deliveryAddress, phone, paymentMethod: paymentMethod || "cod", deliveryCharge: finalDeliveryCharge, discount: finalDiscount, couponCode: couponCode || "", timeline: [{ status: "placed", note: "Order placed successfully" }] });

    // Extract city from delivery address for nearest shopkeeper matching
    const customerCity = extractCity(deliveryAddress).toLowerCase();

    // Group by shopkeeper
    const shopkeeperMap = {};
    resolvedItems.forEach((item) => {
      if (!shopkeeperMap[item.shopkeeperId]) shopkeeperMap[item.shopkeeperId] = [];
      shopkeeperMap[item.shopkeeperId].push(item);
    });

    // For each shopkeeper group, find nearest shopkeeper in same city
    await Promise.all(
      Object.entries(shopkeeperMap).map(async ([shopkeeperId, items]) => {
        // Try to find a shopkeeper in the same city
        let targetShopkeeperId = shopkeeperId;
        let targetShopkeeperName = items[0].shopkeeperName;

        if (customerCity) {
          const nearestShopkeeper = await User.findOne({
            role: "shopkeeper",
            location: { $regex: customerCity, $options: "i" },
          });
          if (nearestShopkeeper) {
            targetShopkeeperId = nearestShopkeeper._id.toString();
            targetShopkeeperName = nearestShopkeeper.name;
          }
        }

        const paymentInfo = paymentMethod === "cod" ? "💵 Cash on Delivery" :
                            paymentMethod === "upi" ? "📱 UPI Payment" :
                            paymentMethod === "card" ? "💳 Card Payment" : paymentMethod;

        await Notification.create({
          shopkeeperId: targetShopkeeperId,
          orderId: order._id.toString(),
          message: `🛒 New order from ${customerName} (📱 ${phone}): ${items.map((i) => `${i.productName} x${i.quantity}`).join(", ")} | 💰 ₹${total} | ${paymentInfo} | 📍 Deliver to: ${deliveryAddress}`,
        });
      })
    );

    res.json({ message: "Order placed successfully", order });
    // Send emails in background
    sendOrderConfirmation(order);
    Object.entries(shopkeeperMap).forEach(async ([shopkeeperId, items]) => {
      const sk = await User.findById(shopkeeperId);
      if (sk?.email) sendShopkeeperNotification(sk.email, sk.name, order, items);
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get orders by customer
router.get("/customer/:customerId", async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.params.customerId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all orders - admin only
router.get("/all", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all placed orders for delivery boy to pick
router.get("/available", async (req, res) => {
  try {
    const orders = await Order.find({ status: "accepted", deliveryBoyId: "" }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get orders assigned to a delivery boy
router.get("/delivery/:deliveryBoyId", async (req, res) => {
  try {
    const orders = await Order.find({ deliveryBoyId: req.params.deliveryBoyId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update order status (shopkeeper accepts, delivery boy picks & delivers)
router.put("/:id/status", async (req, res) => {
  try {
    const { status, deliveryBoyId, deliveryBoyName } = req.body;
    const update = { status };
    if (deliveryBoyId) { update.deliveryBoyId = deliveryBoyId; update.deliveryBoyName = deliveryBoyName; }
    const notes = { accepted: "Order accepted by shopkeeper", out_for_delivery: `Out for delivery by ${deliveryBoyName || "delivery boy"}`, delivered: "Order delivered successfully", cancelled: "Order cancelled" };
    update.$push = { timeline: { status, note: notes[status] || status, time: new Date() } };
    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json({ message: "Order updated", order });
    // Send status update email
    if (order.customerEmail) sendStatusUpdate(order.customerEmail, order.customerName, order._id.toString(), status);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel order
router.put("/:id/cancel", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.status === "delivered") return res.status(400).json({ message: "Cannot cancel a delivered order" });
    if (order.status === "cancelled") return res.status(400).json({ message: "Order already cancelled" });

    // If delivery boy already picked up, add penalty to customer
    const cancelledAfterPickup = order.status === "out_for_delivery";
    if (cancelledAfterPickup) {
      await User.findByIdAndUpdate(order.customerId, { $inc: { cancelPenalty: 30 } });
    }

    await Order.findByIdAndUpdate(req.params.id, {
      status: "cancelled",
      cancelledAfterPickup,
    });

    res.json({ message: "Order cancelled", cancelledAfterPickup, penalty: cancelledAfterPickup ? 30 : 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get customer penalty
router.get("/penalty/:customerId", async (req, res) => {
  try {
    const user = await User.findById(req.params.customerId).select("cancelPenalty");
    res.json({ penalty: user?.cancelPenalty || 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Clear penalty after it's applied to an order
router.put("/penalty/:customerId/clear", async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.customerId, { cancelPenalty: 0 });
    res.json({ message: "Penalty cleared" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

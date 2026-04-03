const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const User = require("../models/User");

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, phone, location } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email already exists" });
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword, role: role || "customer", phone: phone || "", location: location || "" });
    res.json({ message: "Registered successfully", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });
    const match = await bcrypt.compare(password, user.password);
    // fallback for plain text passwords (old accounts)
    const valid = match || user.password === password;
    if (!valid) return res.status(401).json({ message: "Invalid credentials" });
    res.json({ message: "Login successful", user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role, address: user.address || "", phone: user.phone || "", location: user.location || "" } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all users - admin only
router.get("/users", async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: "admin" } }).select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin login
router.post("/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, role: "admin" });
    if (!user) return res.status(401).json({ message: "Invalid admin credentials" });
    const match = await bcrypt.compare(password, user.password);
    const valid = match || user.password === password;
    if (!valid) return res.status(401).json({ message: "Invalid admin credentials" });
    res.json({ message: "Admin login successful", user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update user profile
router.put("/update-profile/:id", async (req, res) => {
  try {
    const { address, phone, name, location } = req.body;
    const update = {};
    if (address !== undefined) update.address = address;
    if (phone !== undefined) update.phone = phone;
    if (name !== undefined) update.name = name;
    if (location !== undefined) update.location = location;
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json({ address: user.address, phone: user.phone, name: user.name, location: user.location });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Forgot password
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "No account found with this email" });
    if (!user.phone) return res.status(400).json({ message: "No phone number linked to this account.", name: user.name });
    res.json({ message: "User found", phone: user.phone, name: user.name, masked: "XXXXXX" + user.phone.slice(-4) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reset password
router.put("/reset-password", async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(user._id, { password: hashedPassword });
    res.json({ message: "Password reset successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all nearby delivery boys by city
router.get("/nearby-delivery-boys/:city", async (req, res) => {
  try {
    const deliveryBoys = await User.find({ role: "deliveryBoy", location: { $regex: req.params.city, $options: "i" } }).select("-password");
    res.json(deliveryBoys);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get nearest shopkeeper by city
router.get("/nearest-shopkeeper/:city", async (req, res) => {
  try {
    const shopkeeper = await User.findOne({ role: "shopkeeper", location: { $regex: req.params.city, $options: "i" } }).select("-password");
    res.json(shopkeeper || null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get nearest delivery boy by city
router.get("/nearest-delivery/:city", async (req, res) => {
  try {
    const deliveryBoy = await User.findOne({ role: "deliveryBoy", location: { $regex: req.params.city, $options: "i" } }).select("-password");
    res.json(deliveryBoy || null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Forgot password - send OTP
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "No account found with this email" });
    if (!user.phone) return res.status(400).json({ message: "No phone number linked to this account." });
    res.json({ message: "User found", phone: user.phone, masked: "XXXXXX" + user.phone.slice(-4) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

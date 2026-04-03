require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");

async function addDeliveryBoy() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ MongoDB connected");

  const existing = await User.findOne({ email: "dharm@delivery.com" });
  if (existing) {
    console.log("⚠️  Dharm already exists!");
    mongoose.disconnect();
    return;
  }

  await User.create({
    name: "Dharm",
    email: "dharm@delivery.com",
    password: "dharm123",
    role: "deliveryBoy",
    location: "Pune",
  });

  console.log("✅ Dharm added as delivery boy!");
  console.log("   Email: dharm@delivery.com");
  console.log("   Password: dharm123");
  console.log("   Login at: http://localhost:3000/delivery/login");

  mongoose.disconnect();
}

addDeliveryBoy().catch((err) => { console.error("❌ Failed:", err.message); mongoose.disconnect(); });

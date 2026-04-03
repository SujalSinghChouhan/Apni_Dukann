require("dotenv").config();
const mongoose = require("mongoose");
const Coupon = require("./models/Coupon");

const coupons = [
  { code: "WELCOME10", discountType: "percent", discountValue: 10, minOrder: 0, maxDiscount: 100 },
  { code: "FLAT50", discountType: "flat", discountValue: 50, minOrder: 200, maxDiscount: 50 },
  { code: "SAVE20", discountType: "percent", discountValue: 20, minOrder: 500, maxDiscount: 200 },
  { code: "APNI100", discountType: "flat", discountValue: 100, minOrder: 999, maxDiscount: 100 },
  { code: "FIRST30", discountType: "percent", discountValue: 30, minOrder: 300, maxDiscount: 150 },
  { code: "DUKANN15", discountType: "percent", discountValue: 15, minOrder: 400, maxDiscount: 120 },
  { code: "SUPER200", discountType: "flat", discountValue: 200, minOrder: 1499, maxDiscount: 200 },
  { code: "FESTIVE25", discountType: "percent", discountValue: 25, minOrder: 600, maxDiscount: 250 },
  { code: "LUCKY75", discountType: "flat", discountValue: 75, minOrder: 350, maxDiscount: 75 },
];

async function seedCoupons() {
  await mongoose.connect(process.env.MONGO_URI);
  await Coupon.deleteMany({});
  await Coupon.insertMany(coupons);
  console.log("✅ Coupons seeded:");
  coupons.forEach((c) => console.log(`   ${c.code} — ${c.discountType === "percent" ? `${c.discountValue}% off` : `₹${c.discountValue} off`} (min order ₹${c.minOrder})`));
  mongoose.disconnect();
}

seedCoupons().catch((err) => { console.error("❌ Failed:", err.message); mongoose.disconnect(); });

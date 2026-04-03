const express = require("express");
const router = express.Router();
const { generateOTP, sendOTP, saveOTP, verifyOTP } = require("../otpService");

// Send OTP
router.post("/send", async (req, res) => {
  try {
    const { phone, purpose } = req.body;
    if (!phone) return res.status(400).json({ message: "Phone number required" });

    const otp = generateOTP();
    saveOTP(phone, otp);

    // In development, log OTP to console
    console.log(`📱 OTP for ${phone}: ${otp} (Purpose: ${purpose})`);

    const sent = await sendOTP(phone, otp);

    // Even if SMS fails, return success in dev mode with OTP in response
    if (!sent) {
      console.log("⚠️ SMS not sent (check API key), using console OTP");
      return res.json({ message: "OTP sent (check console)", devOtp: otp });
    }

    res.json({ message: "OTP sent successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Verify OTP
router.post("/verify", (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) return res.status(400).json({ message: "Phone and OTP required" });
  const valid = verifyOTP(phone, otp);
  if (!valid) return res.status(400).json({ message: "Invalid or expired OTP" });
  res.json({ message: "OTP verified successfully", verified: true });
});

module.exports = router;

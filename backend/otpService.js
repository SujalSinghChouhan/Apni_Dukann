const axios = require("axios");

// Store OTPs temporarily in memory { phone: { otp, expiresAt } }
const otpStore = {};

// Generate 6 digit OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send OTP via Fast2SMS
async function sendOTP(phone, otp) {
  try {
    const response = await axios.get("https://www.fast2sms.com/dev/bulkV2", {
      params: {
        authorization: process.env.FAST2SMS_API_KEY,
        variables_values: otp,
        route: "otp",
        numbers: phone,
      },
    });
    return response.data.return === true;
  } catch (err) {
    console.error("Fast2SMS error:", err.message);
    return false;
  }
}

// Save OTP with 5 min expiry
function saveOTP(phone, otp) {
  otpStore[phone] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };
}

// Verify OTP
function verifyOTP(phone, otp) {
  const record = otpStore[phone];
  if (!record) return false;
  if (Date.now() > record.expiresAt) { delete otpStore[phone]; return false; }
  if (record.otp !== otp) return false;
  delete otpStore[phone];
  return true;
}

module.exports = { generateOTP, sendOTP, saveOTP, verifyOTP };

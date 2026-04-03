const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

// Send order confirmation to customer
async function sendOrderConfirmation(order) {
  try {
    const itemsHtml = order.items.map(i =>
      `<tr><td style="padding:8px;border-bottom:1px solid #eee">${i.productName}</td><td style="padding:8px;border-bottom:1px solid #eee">x${i.quantity}</td><td style="padding:8px;border-bottom:1px solid #eee">₹${i.price * i.quantity}</td></tr>`
    ).join("");

    await transporter.sendMail({
      from: `"Apni Dukann 🛒" <${process.env.EMAIL_USER}>`,
      to: order.customerEmail,
      subject: `✅ Order Confirmed #${order._id.toString().slice(0,8).toUpperCase()}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f9f9f9;padding:20px">
          <div style="background:linear-gradient(135deg,#232f3e,#ff9900);padding:24px;border-radius:12px 12px 0 0;text-align:center">
            <h1 style="color:#fff;margin:0">🛒 Apni Dukann</h1>
            <p style="color:rgba(255,255,255,0.8);margin:8px 0 0">Your Local Marketplace</p>
          </div>
          <div style="background:#fff;padding:24px;border-radius:0 0 12px 12px">
            <h2 style="color:#232f3e">✅ Order Confirmed!</h2>
            <p style="color:#555">Hi <strong>${order.customerName}</strong>, your order has been placed successfully!</p>
            <div style="background:#f9f9f9;padding:16px;border-radius:8px;margin:16px 0">
              <p style="margin:0 0 4px"><strong>Order ID:</strong> #${order._id.toString().slice(0,8).toUpperCase()}</p>
              <p style="margin:0 0 4px"><strong>📍 Delivery:</strong> ${order.deliveryAddress}</p>
              <p style="margin:0 0 4px"><strong>📱 Phone:</strong> ${order.phone}</p>
              <p style="margin:0"><strong>💳 Payment:</strong> ${order.paymentMethod === "cod" ? "Cash on Delivery" : order.paymentMethod === "upi" ? "UPI" : "Card"}</p>
            </div>
            <table style="width:100%;border-collapse:collapse">
              <thead><tr style="background:#ff9900;color:#fff"><th style="padding:10px;text-align:left">Item</th><th style="padding:10px">Qty</th><th style="padding:10px">Price</th></tr></thead>
              <tbody>${itemsHtml}</tbody>
            </table>
            <div style="text-align:right;margin-top:16px;padding:16px;background:#f9f9f9;border-radius:8px">
              ${order.deliveryCharge === 0 ? '<p style="color:#27ae60;margin:4px 0">🚚 Free Delivery</p>' : `<p style="margin:4px 0">🚚 Delivery: ₹${order.deliveryCharge}</p>`}
              ${order.discount > 0 ? `<p style="color:#27ae60;margin:4px 0">🎟️ Discount: -₹${order.discount}</p>` : ""}
              <h3 style="color:#ff9900;margin:8px 0 0">Total: ₹${order.total}</h3>
            </div>
            <p style="color:#888;font-size:13px;margin-top:20px;text-align:center">Thank you for shopping with Apni Dukann! 🛒</p>
          </div>
        </div>
      `,
    });
    console.log("✅ Order confirmation email sent to", order.customerEmail);
  } catch (err) {
    console.log("⚠️ Email not sent (check EMAIL_USER and EMAIL_PASS in .env):", err.message);
  }
}

// Send new order notification to shopkeeper
async function sendShopkeeperNotification(shopkeeperEmail, shopkeeperName, order, items) {
  try {
    await transporter.sendMail({
      from: `"Apni Dukann 🛒" <${process.env.EMAIL_USER}>`,
      to: shopkeeperEmail,
      subject: `🛒 New Order Received #${order._id.toString().slice(0,8).toUpperCase()}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
          <div style="background:#232f3e;padding:20px;border-radius:12px 12px 0 0;text-align:center">
            <h2 style="color:#ff9900;margin:0">🛒 New Order Alert!</h2>
          </div>
          <div style="background:#fff;padding:24px;border-radius:0 0 12px 12px;border:1px solid #eee">
            <p>Hi <strong>${shopkeeperName}</strong>, you have a new order!</p>
            <div style="background:#fff8f0;border:1px solid #ff9900;border-radius:8px;padding:16px;margin:16px 0">
              <p style="margin:4px 0"><strong>👤 Customer:</strong> ${order.customerName}</p>
              <p style="margin:4px 0"><strong>📱 Phone:</strong> ${order.phone}</p>
              <p style="margin:4px 0"><strong>📍 Address:</strong> ${order.deliveryAddress}</p>
              <p style="margin:4px 0"><strong>💰 Total:</strong> ₹${order.total}</p>
            </div>
            <p><strong>Items:</strong> ${items.map(i => `${i.productName} x${i.quantity}`).join(", ")}</p>
            <p style="color:#888;font-size:13px">Please accept the order from your dashboard.</p>
          </div>
        </div>
      `,
    });
    console.log("✅ Shopkeeper notification email sent to", shopkeeperEmail);
  } catch (err) {
    console.log("⚠️ Shopkeeper email not sent:", err.message);
  }
}

// Send order status update to customer
async function sendStatusUpdate(customerEmail, customerName, orderId, status) {
  const statusMessages = {
    accepted: { emoji: "✅", text: "Your order has been accepted by the shopkeeper!" },
    out_for_delivery: { emoji: "🛵", text: "Your order is out for delivery!" },
    delivered: { emoji: "🎉", text: "Your order has been delivered successfully!" },
    cancelled: { emoji: "❌", text: "Your order has been cancelled." },
  };
  const msg = statusMessages[status];
  if (!msg) return;
  try {
    await transporter.sendMail({
      from: `"Apni Dukann 🛒" <${process.env.EMAIL_USER}>`,
      to: customerEmail,
      subject: `${msg.emoji} Order Update #${orderId.slice(0,8).toUpperCase()}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:500px;margin:0 auto;text-align:center;padding:32px">
          <div style="font-size:64px">${msg.emoji}</div>
          <h2 style="color:#232f3e">Order Update</h2>
          <p style="color:#555;font-size:16px">Hi <strong>${customerName}</strong>,</p>
          <p style="color:#555;font-size:16px">${msg.text}</p>
          <p style="color:#888;font-size:13px">Order ID: #${orderId.slice(0,8).toUpperCase()}</p>
          <p style="color:#888;font-size:13px;margin-top:24px">Thank you for shopping with Apni Dukann! 🛒</p>
        </div>
      `,
    });
  } catch (err) {
    console.log("⚠️ Status email not sent:", err.message);
  }
}

module.exports = { sendOrderConfirmation, sendShopkeeperNotification, sendStatusUpdate };

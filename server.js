// Optional Razorpay backend starter. Run with Node.js after installing dependencies.
// npm install express razorpay dotenv cors
require("dotenv").config();
const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const cors = require("cors");

const app = express();
app.use(cors({ origin: process.env.STORE_URL, methods: ["POST"] }));
app.use(express.json());

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  console.warn("Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server environment.");
}
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// IMPORTANT: Replace this with a server-side product catalogue and calculate
// the amount from trusted product IDs/quantities. Never trust client-supplied amount.
app.post("/api/create-order", async (req, res) => {
  try {
    const amountRupees = Number(req.body.amount);
    if (!Number.isFinite(amountRupees) || amountRupees < 1) {
      return res.status(400).json({ error: "Invalid order amount" });
    }
    const order = await razorpay.orders.create({
      amount: Math.round(amountRupees * 100),
      currency: "INR",
      receipt: `raymart_${Date.now()}`
    });
    res.json({ id: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not create payment order" });
  }
});

app.post("/api/verify-payment", (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(razorpay_signature || "");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(400).json({ verified: false });
  }
  // Persist the verified payment and mark its order paid in your database here.
  res.json({ verified: true });
});

app.listen(process.env.PORT || 3000, () => console.log("Raymart payment API is running"));

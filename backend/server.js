const express = require("express");
const cors = require("cors");
const Razorpay = require("razorpay");
const admin = require("firebase-admin"); // ✅ REQUIRED
const crypto = require("crypto");
require("dotenv").config();

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

// ✅ FIREBASE ADMIN SETUP
const serviceAccount = require("./firebase-service-account.json");
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});
const db = admin.firestore();
console.log("🔥 Firebase Admin initialized:", admin.app().name);

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// 1. CREATE ORDER (unchanged)
app.post("/api/payments/create-order", async (req, res) => {
  try {
    const { rollNo, name, email, class: studentClass, amount } = req.body;
    console.log("📥 Order:", { rollNo, amount });

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `late-${rollNo}-${Date.now()}`,
      notes: { rollNo, name, class: studentClass },
    });

    res.json({
      orderId: order.id,
      key: process.env.RAZORPAY_PUBLIC_KEY,
      amountInPaise: order.amount,
    });
  } catch (error) {
    console.error("❌ Order error:", error);
    res.status(500).json({ error: error.message });
  }
});

// 2. VERIFY + FIRESTORE SAVE (SINGLE ENDPOINT)
app.post("/api/payments/verify", async (req, res) => {
  console.log("🔍 VERIFY CALLED:", req.body);

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      rollNo,
      name,
      class: studentClass,
      email,
      amount,
      count,
    } = req.body;

    // Signature verification
    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign)
      .digest("hex");

    if (razorpay_signature !== expectedSign) {
      console.log("❌ Invalid signature");
      return res.status(400).json({ error: "Invalid signature" });
    }

    console.log("✅ Signature verified");

    // ✅ FIRESTORE SAVE
    const now = new Date();
    const monthYear = `${now.getMonth() + 1}_${now.getFullYear()}`; // 3_2026

    const paymentData = {
      studentName: name,
      class: studentClass,
      email: email,
      fineAmount: parseFloat(amount),
      lateCount: parseInt(count),
      paidAt: admin.firestore.FieldValue.serverTimestamp(),
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      monthYear: `${now.getMonth() + 1} ${now.getFullYear()}`,
    };

    console.log("📁 Saving to payments/" + monthYear + "/" + rollNo);

    // ✅ DYNAMIC FIELD (rollNo as field name)
    await db
      .collection("payments")
      .doc(monthYear)
      .set(
        {
          [rollNo]: paymentData,
        },
        { merge: true },
      );

    console.log("✅ SAVED TO FIRESTORE!");

    res.json({
      success: true,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      timestamp: now.toISOString(),
    });
  } catch (error) {
    console.error("❌ FULL ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`🚀 Server: http://localhost:${port}`);
});

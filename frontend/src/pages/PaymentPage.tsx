import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useState } from "react";

const PaymentPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Match EXACTLY with FormPage params
  const student = {
    name: decodeURIComponent(searchParams.get("name") || "Rahul Sharma"),
    rollNo: searchParams.get("rollNo") || "12345",
    class: searchParams.get("class") || "AN4K",
    email: decodeURIComponent(searchParams.get("email") || "rahul@example.com"),
    amount: parseFloat(searchParams.get("amount") || "150"),
    count: parseInt(searchParams.get("count") || "0"),
  };

  // UPDATE THIS TO YOUR BACKEND URL
  const API_BASE = "http://localhost:8080"; // Local dev
  // const API_BASE = 'https://your-api.vercel.app'; // Production

  const handlePayNow = async () => {
    if (loading) return;
    setLoading(true);

    try {
      // 1. Create order
      const orderRes = await fetch(`${API_BASE}/api/payments/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rollNo: student.rollNo,
          name: student.name,
          email: student.email,
          class: student.class,
          amount: student.amount,
        }),
      });

      if (!orderRes.ok) {
        const error = await orderRes.json();
        throw new Error(error.error || "Order creation failed");
      }

      const { orderId, key, amountInPaise } = await orderRes.json();

      // 2. Load Razorpay
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.head.appendChild(script);

      script.onload = () => {
        const options = {
          key,
          amount: amountInPaise,
          currency: "INR",
          name: "APV Late Comers System",
          description: `Late fine payment - ${student.name}`,
          order_id: orderId,
          prefill: {
            name: student.name,
            email: student.email,
          },
          notes: {
            rollNo: student.rollNo,
            class: student.class,
          },
          handler: async (response) => {
            try {
              const verifyRes = await fetch(`${API_BASE}/api/payments/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  // ✅ ADD ALL FORM DATA HERE
                  name: student.name,
                  rollNo: student.rollNo,
                  class: student.class,
                  email: student.email,
                  amount: student.amount,
                  count: student.count,
                }),
              });

              console.log("🔍 Verify response status:", verifyRes.status); // DEBUG

              if (verifyRes.ok) {
                const paymentData = await verifyRes.json();

                // ✅ PASS ALL DATA TO SUCCESS PAGE
                const allParams = new URLSearchParams({
                  name: encodeURIComponent(student.name),
                  rollNo: student.rollNo,
                  class: student.class,
                  email: encodeURIComponent(student.email),
                  amount: student.amount.toString(),
                  count: student.count.toString(),
                  status: "success",
                  paymentId: paymentData.paymentId,
                  orderId: paymentData.orderId,
                  timestamp: paymentData.timestamp,
                });

                navigate(`/success?${allParams.toString()}`);
              } else {
                const error = await verifyRes.json();
                console.error("❌ Verify failed:", error);
                alert("Payment verification failed: " + error.error);
              }
            } catch (error) {
              console.error("❌ Payment error:", error);
              alert("Payment failed");
            }
          },

          theme: {
            color: "#1E40AF",
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
        setLoading(false);
      };
    } catch (error) {
      console.error("Payment error:", error);
      setLoading(false);
      alert("Payment setup failed: " + error.message);
    }
  };

  return (
    <div className="container mx-auto max-w-lg px-4 py-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1 text-sm text-primary hover:underline"
      >
        ← Back to Form
      </Link>

      <div className="rounded-xl bg-card p-6 shadow-md">
        <h1 className="mb-4 text-xl font-bold text-foreground md:text-2xl">
          Student Details
        </h1>

        <div className="space-y-3 text-sm md:text-base">
          {[
            ["Full Name", student.name],
            ["Roll Number", student.rollNo],
            ["Class", student.class],
            ["Email", student.email],
            ["Late Count", student.count.toString()],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between border-b border-border pb-2"
            >
              <span className="text-muted-foreground">{label}</span>
              <span className="font-medium text-foreground">{value}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-lg bg-danger-light p-4 text-center">
          <p className="text-sm text-muted-foreground">Fine Amount</p>
          <p className="text-3xl font-bold text-destructive md:text-4xl">
            ₹{student.amount.toFixed(0)}
          </p>
          {student.count > 3 && (
            <p className="text-xs text-muted-foreground mt-1">
              {student.count - 3} late entries this month
            </p>
          )}
        </div>

        <button
          onClick={handlePayNow}
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-success py-3 font-semibold text-success-foreground transition-all hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
        >
          {loading ? (
            <>
              <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V8a6 6 0 018 6h1a4 4 0 01-4 4 4 4 0 01-8 0z"
                />
              </svg>
              Processing Payment...
            </>
          ) : (
            `💳 Pay Now ₹${student.amount.toFixed(0)}`
          )}
        </button>
      </div>
    </div>
  );
};

export default PaymentPage;

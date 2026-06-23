import { useSearchParams, Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import html2pdf from "html2pdf.js";

const SuccessPage = () => {
  const [params] = useSearchParams();
  const receiptRef = useRef<HTMLDivElement>(null);
  const [pdfReady, setPdfReady] = useState(false);

  // ✅ EXACT FormPage field mapping
  const paymentData = {
    status: params.get("status") || "success",
    name: decodeURIComponent(params.get("name") || "Student Name"), // fullName
    rollNo: params.get("rollNo") || "12345", // rollNumber
    class: params.get("class") || "AN4K", // className
    email: decodeURIComponent(params.get("email") || "student@agnel.edu"), // email
    amount: parseFloat(params.get("amount") || "50"), // Firebase uf
    count: parseInt(params.get("count") || "0"), // Firebase count
    paymentId: params.get("paymentId") || "pay_MOCK123", // Razorpay
    orderId: params.get("orderId") || "order_MOCK123", // Razorpay
    monthYear: params.get("monthYear") || "", // Firebase
    timestamp: params.get("timestamp") || new Date().toISOString(),
  };
  // Add this right after paymentData object:
  // Add this right after paymentData object:
  console.log("🔍 ALL URL PARAMS:", Object.fromEntries(params.entries()));
  console.log("📄 paymentData:", paymentData);

  const isSuccess = paymentData.status === "success";

  useEffect(() => {
    const timer = setTimeout(() => setPdfReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const downloadReceipt = () => {
    if (!receiptRef.current || !pdfReady) return alert("Please wait...");

    const opt: any = {
      margin: 0.25,
      filename: `APV-Late-Fine-${paymentData.rollNo}-${paymentData.paymentId}.pdf`,
      image: { type: "jpg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
    };

    html2pdf().set(opt).from(receiptRef.current).save();
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="container mx-auto max-w-lg px-4 py-8">
      <div className="rounded-xl bg-card p-6 shadow-md text-center">
        {/* Status */}
        {isSuccess ? (
          <>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
              <svg
                className="h-8 w-8 text-success"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={3}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-success md:text-3xl">
              Payment Successful!
            </h1>
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <svg
                className="h-8 w-8 text-destructive"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={3}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-destructive md:text-3xl">
              Payment Failed
            </h1>
          </>
        )}

        {/* Form Data Display */}
        <div className="mt-6 text-left">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Student Details (From Form)
          </h2>
          <div className="space-y-2 text-sm">
            {[
              ["Full Name", paymentData.name],
              ["Roll Number", paymentData.rollNo],
              ["Class", paymentData.class],
              ["Email", paymentData.email],
              ["Late Count", paymentData.count.toString()],
              ["Fine Amount", `₹${paymentData.amount.toFixed(0)}`],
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
        </div>

        {/* Receipt PDF */}
        {isSuccess && pdfReady && (
          <div className="mt-8">
            <div
              ref={receiptRef}
              className="max-w-2xl mx-auto p-6 bg-white border-2 border-gray-200 rounded-lg shadow-xl mb-6"
              style={{
                fontFamily: "Helvetica, Arial, sans-serif",
                fontSize: "14px",
                lineHeight: 1.4,
              }}
            >
              {/* Header */}
              <div className="text-center border-b-2 border-gray-300 pb-6 mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  AGNEL POLYTECHNIC VASHI
                </h1>
                <p className="text-lg font-semibold text-gray-700 mb-1">
                  Late Comers Fine Receipt
                </p>
                <p className="text-sm text-gray-600">
                  Sector 34, Vashi, Navi Mumbai - 400703
                </p>
              </div>

              {/* Payment Details */}
              <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end mb-8 gap-4">
                <div className="space-y-2 text-sm">
                  <p>
                    <strong>Payment ID:</strong>{" "}
                    <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">
                      {paymentData.paymentId}
                    </span>
                  </p>
                  <p>
                    <strong>Order ID:</strong> {paymentData.orderId}
                  </p>
                  <p>
                    <strong>Date:</strong> {formatDate(paymentData.timestamp)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-4xl font-bold text-blue-600">
                    ₹{paymentData.amount.toFixed(0)}
                  </p>
                  <p className="text-sm text-gray-600 font-medium mt-1">
                    Late Fine Payment
                  </p>
                  {paymentData.count > 3 && (
                    <p className="text-xs text-gray-500">
                      ({paymentData.count - 3} late entries)
                    </p>
                  )}
                </div>
              </div>

              {/* Form Data in Receipt */}
              <div className="bg-gray-50 p-5 rounded-lg mb-6">
                <h3 className="font-semibold text-gray-800 mb-4 text-sm uppercase tracking-wide border-b pb-2">
                  Student Details
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-sm">
                  <div>
                    <strong>Full Name:</strong> {paymentData.name}
                  </div>
                  <div>
                    <strong>Roll Number:</strong> {paymentData.rollNo}
                  </div>
                  <div>
                    <strong>Class:</strong> {paymentData.class}
                  </div>
                  <div>
                    <strong>Email:</strong> {paymentData.email}
                  </div>
                  <div className="col-span-2">
                    <strong>Late Instances:</strong> {paymentData.count}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="border-t-2 border-gray-300 pt-6 text-center text-sm text-gray-600">
                <p>✅ Payment successfully verified via Razorpay</p>
                <p className="mt-2">
                  Show this receipt to Lab Assistant with Payment ID
                </p>
                <p className="mt-2 font-semibold">
                  APV Late Comers System | {formatDate(paymentData.timestamp)}
                </p>
              </div>
            </div>

            <button
              onClick={downloadReceipt}
              className="w-full rounded-lg border-2 border-primary py-3 font-semibold text-primary hover:bg-primary hover:text-white transition-all shadow-md mb-4"
            >
              📄 Download Receipt PDF
            </button>
          </div>
        )}

        <Link
          to="/"
          className="block w-full rounded-lg bg-secondary py-3 font-semibold text-secondary-foreground text-center hover:bg-secondary/80 transition-all shadow-md"
        >
          ← Check Another Student
        </Link>

        {isSuccess && (
          <p className="mt-4 text-sm text-muted-foreground text-center">
            Show receipt with{" "}
            <strong>Payment ID: {paymentData.paymentId}</strong> to Lab
            Assistant
          </p>
        )}
      </div>
    </div>
  );
};

export default SuccessPage;

import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { verifyKhaltiPayment } from "../../../api/payments";

export default function PaymentResultPage() {
  const { search } = useLocation();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const params = new URLSearchParams(search);
      const pidx = params.get("pidx");
      const status = params.get("status");

      if (!pidx) {
        setError("Payment was not completed or was cancelled.");
        setLoading(false);
        return;
      }

      try {
        const res = await verifyKhaltiPayment(pidx);
        setMessage(res.data.message || "Payment verified successfully.");
      } catch (err) {
        setError(
          status === "User canceled"
            ? "Payment was cancelled."
            : err?.response?.data?.message || "Payment verification failed.",
        );
      } finally {
        setLoading(false);
      }
    })();
  }, [search]);

  if (loading) {
    return (
      <div className="p-6 text-sm text-gray-600">Verifying payment...</div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <h1 className="text-lg font-semibold">Payment Failed</h1>
        <p className="mt-3">{error}</p>
        <div className="mt-4">
          <Link to="/orders" className="ss-btn-primary inline-flex">
            View Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg ss-card p-6">
      <h1 className="text-xl font-semibold text-midnight">Payment Successful</h1>
      <p className="mt-2 text-sm text-gray-600">{message}</p>
      <div className="mt-4 flex gap-3">
        <Link to="/orders" className="ss-btn-primary inline-flex">
          View My Orders
        </Link>
        <Link to="/transactions" className="ss-btn-outline inline-flex">
          Transaction History
        </Link>
      </div>
    </div>
  );
}

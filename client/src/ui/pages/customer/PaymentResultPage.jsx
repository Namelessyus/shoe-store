import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { verifyPaymentV2 } from "../../../api/payments";

export default function PaymentResultPage() {
  const { search } = useLocation();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const params = new URLSearchParams(search);
        const encoded = params.get("data");

        if (!encoded) {
          setError("Payment was not completed or was cancelled.");
          setLoading(false);
          return;
        }

        let decoded;
        try {
          decoded = JSON.parse(atob(encoded));
        } catch {
          setError("Could not parse payment response.");
          setLoading(false);
          return;
        }

        if (decoded.status !== "COMPLETE") {
          setError(`Payment status: ${decoded.status || "unknown"}`);
          setLoading(false);
          return;
        }

        const res = await verifyPaymentV2(decoded);
        setMessage(res.data.message || "Payment verified successfully.");
      } catch (err) {
        setError(
          err?.response?.data?.message || "Payment verification failed.",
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
      <div className="mx-auto max-w-lg rounded border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <h1 className="text-lg font-semibold">Payment Failed</h1>
        <p className="mt-3">{error}</p>
        <div className="mt-4">
          <Link
            to="/orders"
            className="rounded-2xl bg-slateblue px-4 py-2 text-sm text-white"
          >
            View Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg rounded border bg-white p-6">
      <h1 className="text-xl font-semibold">Payment Successful</h1>
      <p className="mt-2 text-sm text-gray-600">{message}</p>
      <div className="mt-4">
        <Link
          to="/orders"
          className="rounded-2xl bg-slateblue px-4 py-2 text-sm text-white"
        >
          View My Orders
        </Link>
      </div>
    </div>
  );
}

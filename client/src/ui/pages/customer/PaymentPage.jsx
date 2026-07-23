import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { initiateKhaltiPayment } from "../../../api/payments";

export default function PaymentPage() {
  const { orderId } = useParams();
  const [payload, setPayload] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await initiateKhaltiPayment(orderId);
        if (!cancelled) setPayload(res.data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.response?.data?.message || "Unable to load payment details.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  function goToKhalti() {
    if (!payload?.payment_url) return;
    setRedirecting(true);
    window.location.href = payload.payment_url;
  }

  if (loading) {
    return <div className="p-6 text-sm text-gray-600">Loading payment...</div>;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <h1 className="text-lg font-semibold">Payment Unavailable</h1>
        <p className="mt-2">{error}</p>
        <div className="mt-4">
          <Link to="/orders" className="ss-link">
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg ss-card p-6">
      <h1 className="text-xl font-semibold text-midnight">Pay with Khalti</h1>
      <div className="mt-2 text-sm text-gray-600">
        Order Total:{" "}
        <span className="font-semibold text-midnight">
          Rs {Number(payload?.amount ?? 0).toLocaleString()}
        </span>
      </div>
      <div className="mt-4 rounded-xl border border-paleslate bg-white/60 p-4 text-sm text-midnight/80">
        <p className="font-semibold">You'll be redirected to Khalti to complete this payment securely.</p>
        <p className="mt-1 text-xs text-gray-600">
          After paying, Khalti will bring you back here automatically.
        </p>
      </div>
      <button
        type="button"
        onClick={goToKhalti}
        disabled={redirecting || !payload?.payment_url}
        className="mt-6 w-full ss-btn-primary disabled:opacity-60"
      >
        {redirecting ? "Redirecting to Khalti..." : "Continue with Khalti"}
      </button>
    </div>
  );
}

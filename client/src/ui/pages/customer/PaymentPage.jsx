import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getEsewaPayload } from "../../../api/payments";

export default function PaymentPage() {
  const { orderId } = useParams();
  const [payload, setPayload] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await getEsewaPayload(orderId);
        setPayload(res.data);
      } catch (err) {
        setError(
          err?.response?.data?.message || "Unable to load payment details.",
        );
      } finally {
        setLoading(false);
      }
    })();
  }, [orderId]);

  if (loading) {
    return <div className="p-6 text-sm text-gray-600">Loading payment...</div>;
  }

  if (error) {
    return (
      <div className="p-6 rounded border bg-red-50 text-red-700">{error}</div>
    );
  }

  const { formUrl, fields } = payload;

  return (
    <div className="mx-auto max-w-lg rounded border bg-white p-6">
      <h1 className="text-xl font-semibold">eSewa Test Payment</h1>
      <div className="mt-2 text-sm text-gray-600">
        Order Total:{" "}
        <span className="font-semibold">Rs {fields.total_amount}</span>
      </div>
      <div className="mt-4 rounded border bg-blue-50 p-4 text-sm text-blue-800">
        <p className="font-semibold">Test payment flow using eSewa sandbox.</p>
        <p className="mt-2">
          You will be redirected to the eSewa payment page. Use eSewa ID
          9806800001 / password Nepal@123 / token 123456 for sandbox testing.
        </p>
      </div>
      <form action={formUrl} method="POST" className="mt-6">
        {Object.entries(fields).map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} />
        ))}
        <button
          type="submit"
          className="mt-4 w-full rounded-2xl px-4 py-2 text-sm text-white ss-btn-primary"
        >
          Pay with eSewa
        </button>
      </form>
    </div>
  );
}

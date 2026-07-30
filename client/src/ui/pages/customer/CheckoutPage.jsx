import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createOrder } from "../../../api/orders";
import { useCart } from "../../../context/CartContext";

const emptyAddress = { full_name: "", phone: "", address: "", city: "" };
const emptyBillingAddress = { full_name: "", address: "" };

export default function CheckoutPage() {
  const { items, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [shipping, setShipping] = useState({ ...emptyAddress });
  const [billing, setBilling] = useState({ ...emptyBillingAddress });
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const shippingFee = items.length ? 150 : 0;
  const total = cartTotal + shippingFee;

  async function placeOrder(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        items: items.map((it) => ({ product_id: it.product_id, quantity: it.quantity })),
        shipping_address: shipping,
        billing_address: billingSameAsShipping
          ? { full_name: shipping.full_name, address: shipping.address }
          : billing,
      };
      const res = await createOrder(payload);
      clearCart();
      navigate(`/payment/${res.data.order_id}`);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div className="md:col-span-2 space-y-4">
        <form onSubmit={placeOrder} className="space-y-4">
          <div className="rounded border bg-white p-6">
            <h1 className="text-xl font-semibold">Shipping Address</h1>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="text-xs text-gray-600">Full Name</label>
                <input
                  className="mt-1 w-full rounded border px-3 py-2 text-sm"
                  value={shipping.full_name}
                  onChange={(e) => setShipping((p) => ({ ...p, full_name: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-gray-600">Phone</label>
                <input
                  className="mt-1 w-full rounded border px-3 py-2 text-sm"
                  value={shipping.phone}
                  onChange={(e) => setShipping((p) => ({ ...p, phone: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-gray-600">City</label>
                <input
                  className="mt-1 w-full rounded border px-3 py-2 text-sm"
                  value={shipping.city}
                  onChange={(e) => setShipping((p) => ({ ...p, city: e.target.value }))}
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-xs text-gray-600">Address</label>
                <input
                  className="mt-1 w-full rounded border px-3 py-2 text-sm"
                  value={shipping.address}
                  onChange={(e) => setShipping((p) => ({ ...p, address: e.target.value }))}
                  required
                />
              </div>
            </div>
          </div>

          <div className="rounded border bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Billing Address</h2>
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={billingSameAsShipping}
                  onChange={(e) => setBillingSameAsShipping(e.target.checked)}
                />
                Same as shipping address
              </label>
            </div>

            {!billingSameAsShipping && (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="text-xs text-gray-600">Full Name</label>
                  <input
                    className="mt-1 w-full rounded border px-3 py-2 text-sm"
                    value={billing.full_name}
                    onChange={(e) => setBilling((p) => ({ ...p, full_name: e.target.value }))}
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs text-gray-600">Address</label>
                  <input
                    className="mt-1 w-full rounded border px-3 py-2 text-sm"
                    value={billing.address}
                    onChange={(e) => setBilling((p) => ({ ...p, address: e.target.value }))}
                    required
                  />
                </div>
              </div>
            )}

            {error ? (
              <div className="mt-4 rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">{error}</div>
            ) : null}

            <div className="mt-4">
              <button disabled={submitting} className="rounded-2xl px-4 py-2 text-sm text-white disabled:opacity-60 ss-btn-primary">
                {submitting ? "Placing..." : "Place Order"}
              </button>
            </div>
          </div>
        </form>
      </div>
      <aside className="rounded border bg-white p-4">
        <h2 className="text-sm font-semibold">Order Summary</h2>
        <div className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal</span>
            <span>Rs {cartTotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Shipping</span>
            <span>Rs {shippingFee.toLocaleString()}</span>
          </div>
          <div className="border-t pt-2 flex justify-between font-semibold">
            <span>Total</span>
            <span>Rs {total.toLocaleString()}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}

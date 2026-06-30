import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createOrder } from "../../../api/orders";
import { useCart } from "../../../context/CartContext";

export default function CheckoutPage() {
  const { items, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", phone: "", address: "", city: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const shipping = items.length ? 150 : 0;
  const total = cartTotal + shipping;

  async function placeOrder(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        items: items.map((it) => ({ product_id: it.product_id, quantity: it.quantity })),
        shipping_address: form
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
      <div className="md:col-span-2 rounded border bg-white p-6">
        <h1 className="text-xl font-semibold">Checkout</h1>
        <form onSubmit={placeOrder} className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="text-xs text-gray-600">Full Name</label>
            <input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={form.full_name} onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))} required />
          </div>
          <div>
            <label className="text-xs text-gray-600">Phone</label>
            <input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} required />
          </div>
          <div>
            <label className="text-xs text-gray-600">City</label>
            <input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} required />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-gray-600">Address</label>
            <input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} required />
          </div>
          {error ? <div className="md:col-span-2 rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">{error}</div> : null}
          <div className="md:col-span-2">
            <button disabled={submitting} className="rounded-2xl px-4 py-2 text-sm text-white disabled:opacity-60 ss-btn-primary">
              {submitting ? "Placing..." : "Place Order"}
            </button>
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
            <span>Rs {shipping.toLocaleString()}</span>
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

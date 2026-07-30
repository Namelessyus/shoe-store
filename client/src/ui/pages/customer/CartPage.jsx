import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../../context/CartContext";
import { useAuth } from "../../../context/AuthContext";

export default function CartPage() {
  const { items, cartTotal, updateQty, removeFromCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [qtyErrors, setQtyErrors] = useState({});

  const shipping = items.length ? 150 : 0;
  const total = cartTotal + shipping;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div className="md:col-span-2 space-y-3">
        <h1 className="text-xl font-semibold">Cart</h1>
        {items.length === 0 ? (
          <div className="rounded border bg-white p-6 text-sm text-gray-600">
            Your cart is empty. <Link to="/products" className="underline">Browse products</Link>.
          </div>
        ) : (
          items.map((it) => (
            <div key={it.product_id} className="flex gap-3 rounded border bg-white p-4">
              <img src={it.image_url} alt={it.name} className="h-20 w-20 rounded object-cover" />
              <div className="flex-1">
                <div className="font-semibold">{it.name}</div>
                <div className="text-sm text-gray-600">Rs {Number(it.price).toLocaleString()}</div>
                <div className="mt-2 flex items-center gap-2">
                  <label className="text-xs text-gray-600">Qty</label>
                  <input
                    type="number"
                    min={1}
                    max={it.stock}
                    value={it.quantity}
                    onChange={(e) => {
                      const result = updateQty(it.product_id, e.target.value);
                      setQtyErrors((prev) => ({ ...prev, [it.product_id]: result.ok ? "" : result.message }));
                    }}
                    className="w-20 rounded border px-3 py-1 text-sm"
                  />
                  <button
                    onClick={() => {
                      if (confirm(`Remove "${it.name}" from your cart?`)) removeFromCart(it.product_id);
                    }}
                    className="text-sm text-red-600"
                  >
                    Remove
                  </button>
                </div>
                {qtyErrors[it.product_id] ? (
                  <div className="mt-1 text-xs text-red-600">{qtyErrors[it.product_id]}</div>
                ) : null}
              </div>
              <div className="text-sm font-semibold">Rs {(it.price * it.quantity).toLocaleString()}</div>
            </div>
          ))
        )}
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
        <button
          disabled={items.length === 0}
          onClick={() => (user ? navigate("/checkout") : navigate("/login"))}
          className="mt-4 w-full rounded-2xl px-4 py-2 text-sm text-white disabled:opacity-60 ss-btn-primary"
        >
          Proceed to Checkout
        </button>
      </aside>
    </div>
  );
}

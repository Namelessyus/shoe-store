import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { Sheet, SheetContent } from "../../components/ui/sheet";

export default function CartSidebar() {
  const { isOpen, closeCart, items, cartTotal, updateQty, removeFromCart } = useCart();
  const navigate = useNavigate();
  const [qtyErrors, setQtyErrors] = useState({});
  const shipping = items.length ? 150 : 0;
  const total = cartTotal + shipping;

  return (
    <Sheet open={isOpen}>
      <SheetContent side="right" className="flex flex-col gap-4 rounded-l-3xl border-l border-paleslate">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">Cart</div>
          <button className="text-sm text-midnight/70 hover:text-midnight transition" onClick={closeCart}>
            Close
          </button>
        </div>

        {items.length === 0 ? (
          <div className="text-sm text-gray-600">
            Your cart is empty.{" "}
            <Link to="/products" onClick={closeCart} className="underline">
              Browse products
            </Link>
            .
          </div>
        ) : (
          <div className="flex-1 space-y-3 overflow-auto">
            {items.map((it) => (
              <div key={it.product_id} className="flex gap-3 rounded-2xl border border-paleslate bg-white/60 p-3">
                <img src={it.image_url} alt={it.name} className="h-14 w-14 rounded-xl object-cover" />
                <div className="flex-1">
                  <div className="text-sm font-semibold leading-snug">{it.name}</div>
                  <div className="mt-1 text-xs text-gray-600">Rs {Number(it.price).toLocaleString()}</div>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={it.stock}
                      value={it.quantity}
                      onChange={(e) => {
                        const result = updateQty(it.product_id, e.target.value);
                        setQtyErrors((prev) => ({ ...prev, [it.product_id]: result.ok ? "" : result.message }));
                      }}
                      className="w-20 rounded-xl border border-paleslate bg-white/60 px-2 py-1 text-sm"
                    />
                    <button
                      onClick={() => {
                        if (confirm(`Remove "${it.name}" from your cart?`)) removeFromCart(it.product_id);
                      }}
                      className="text-xs text-red-600"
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
            ))}
          </div>
        )}

        <div className="border-t pt-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal</span>
            <span>Rs {cartTotal.toLocaleString()}</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-gray-600">Shipping</span>
            <span>Rs {shipping.toLocaleString()}</span>
          </div>
          <div className="mt-2 flex justify-between font-semibold">
            <span>Total</span>
            <span>Rs {total.toLocaleString()}</span>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              disabled={items.length === 0}
              className="flex-1 rounded-xl border border-paleslate bg-white/60 px-3 py-2 text-sm font-semibold disabled:opacity-60 hover:bg-white transition"
              onClick={() => {
                closeCart();
                navigate("/cart");
              }}
            >
              View Cart
            </button>
            <button
              disabled={items.length === 0}
              className="flex-1 rounded-xl px-3 py-2 text-sm font-semibold text-white disabled:opacity-60 transition ss-btn-primary"
              onClick={() => {
                closeCart();
                navigate("/checkout");
              }}
            >
              Checkout
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

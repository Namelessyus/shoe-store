import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const KEY = "shoestore_cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch (e) {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo(() => {
    const cartCount = items.reduce((sum, it) => sum + it.quantity, 0);
    const cartTotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);

    return {
      items,
      isOpen,
      cartCount,
      cartTotal,
      openCart() {
        setIsOpen(true);
      },
      closeCart() {
        setIsOpen(false);
      },
      addToCart(product, qty = 1) {
        const stock =
          product.stock === undefined || product.stock === null ? Infinity : Number(product.stock);
        const existing = items.find((p) => p.product_id === product.product_id);
        const currentQty = existing ? existing.quantity : 0;
        const available = stock - currentQty;

        if (available <= 0) {
          return { ok: false, message: `Only ${stock} in stock. You already have the maximum in your cart.` };
        }

        const addQty = Math.min(qty, available);

        setItems((prev) => {
          const exists = prev.find((p) => p.product_id === product.product_id);
          if (exists) {
            return prev.map((p) =>
              p.product_id === product.product_id ? { ...p, quantity: p.quantity + addQty, stock } : p
            );
          }
          return [
            ...prev,
            {
              product_id: product.product_id,
              name: product.name,
              price: Number(product.price),
              image_url: product.image_url,
              quantity: addQty,
              stock
            }
          ];
        });
        setIsOpen(true);

        if (addQty < qty) {
          return { ok: false, message: `Only ${stock} in stock. Added ${addQty} to your cart (max available).` };
        }
        return { ok: true };
      },
      removeFromCart(productId) {
        setItems((prev) => prev.filter((p) => p.product_id !== productId));
      },
      updateQty(productId, qty) {
        const current = items.find((p) => p.product_id === productId);
        const max = current?.stock === undefined || current?.stock === null ? Infinity : Number(current.stock);
        const nextQty = Math.max(1, Number(qty || 1));
        const clamped = Math.min(nextQty, max);

        setItems((prev) => prev.map((p) => (p.product_id === productId ? { ...p, quantity: clamped } : p)));

        if (nextQty > max) {
          return { ok: false, message: `Only ${max} in stock.` };
        }
        return { ok: true };
      },
      clearCart() {
        setItems([]);
      }
    };
  }, [items, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

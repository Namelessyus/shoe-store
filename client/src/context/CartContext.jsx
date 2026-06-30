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
        setItems((prev) => {
          const existing = prev.find((p) => p.product_id === product.product_id);
          if (existing) {
            return prev.map((p) =>
              p.product_id === product.product_id ? { ...p, quantity: p.quantity + qty } : p
            );
          }
          return [
            ...prev,
            {
              product_id: product.product_id,
              name: product.name,
              price: Number(product.price),
              image_url: product.image_url,
              quantity: qty
            }
          ];
        });
        setIsOpen(true);
      },
      removeFromCart(productId) {
        setItems((prev) => prev.filter((p) => p.product_id !== productId));
      },
      updateQty(productId, qty) {
        setItems((prev) =>
          prev.map((p) => (p.product_id === productId ? { ...p, quantity: Math.max(1, Number(qty || 1)) } : p))
        );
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

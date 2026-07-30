import React from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import CartSidebar from "../shared/CartSidebar";

export default function CustomerLayout() {
  const { user, isAdmin, logout } = useAuth();
  const { cartCount, openCart } = useCart();

  return (
    <div className="min-h-screen bg-linen flex flex-col">
      <header className="border-b border-paleslate bg-white/70 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-semibold">
            <span className="text-midnight">Shoe</span>
            <span className="text-slateblue">Store</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <NavLink
              to="/products"
              className={({ isActive }) => (isActive ? "font-semibold text-midnight" : "text-midnight/70 hover:text-midnight transition")}
            >
              Products
            </NavLink>
            <button onClick={openCart} className="text-midnight/70 hover:text-midnight transition">
              Cart ({cartCount})
            </button>
            {user ? (
              <>
                <NavLink
                  to="/orders"
                  className={({ isActive }) => (isActive ? "font-semibold text-midnight" : "text-midnight/70 hover:text-midnight transition")}
                >
                  Orders
                </NavLink>
                <NavLink
                  to="/transactions"
                  className={({ isActive }) => (isActive ? "font-semibold text-midnight" : "text-midnight/70 hover:text-midnight transition")}
                >
                  Transactions
                </NavLink>
                <NavLink
                  to="/profile"
                  className={({ isActive }) => (isActive ? "font-semibold text-midnight" : "text-midnight/70 hover:text-midnight transition")}
                >
                  Profile
                </NavLink>
                {isAdmin ? (
                  <NavLink to="/admin/dashboard" className="rounded-xl px-3 py-1 text-white transition ss-btn-primary">
                    Admin
                  </NavLink>
                ) : null}
                <button onClick={logout} className="text-midnight/70 hover:text-midnight transition">
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="text-midnight/70 hover:text-midnight transition">
                  Login
                </NavLink>
                <NavLink to="/register" className="rounded-xl px-3 py-1 text-white transition ss-btn-primary">
                  Register
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-paleslate bg-white/70 backdrop-blur-sm mt-auto">
        <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-gray-600">
          © {new Date().getFullYear()} ShoeStore 
          
        </div>
      </footer>
      <CartSidebar />
    </div>
  );
}

import React from "react";
import { Link, NavLink, Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="min-h-full bg-linen">
      <div className="mx-auto grid max-w-7xl grid-cols-12 gap-4 px-4 py-6">
        <aside className="col-span-12 rounded-2xl border border-paleslate bg-white/70 backdrop-blur-sm p-4 md:col-span-3">
          <Link to="/" className="mb-3 inline-flex items-center gap-1 text-xs font-semibold text-slateblue hover:underline">
            ← Back to Store
          </Link>
          <div className="mb-3 text-sm font-semibold">Admin</div>
          <nav className="flex flex-col gap-2 text-sm">
            <NavLink to="/admin/dashboard" className={({ isActive }) => (isActive ? "font-semibold" : "text-gray-600")}>
              Dashboard
            </NavLink>
            <NavLink to="/admin/products" className={({ isActive }) => (isActive ? "font-semibold" : "text-gray-600")}>
              Products
            </NavLink>
            <NavLink to="/admin/orders" className={({ isActive }) => (isActive ? "font-semibold" : "text-gray-600")}>
              Orders
            </NavLink>
            <NavLink to="/admin/transactions" className={({ isActive }) => (isActive ? "font-semibold" : "text-gray-600")}>
              Transactions
            </NavLink>
            <NavLink to="/admin/customers" className={({ isActive }) => (isActive ? "font-semibold" : "text-gray-600")}>
              Customers
            </NavLink>
          </nav>
        </aside>
        <section className="col-span-12 rounded-2xl border border-paleslate bg-white/70 backdrop-blur-sm p-4 md:col-span-9">
          <Outlet />
        </section>
      </div>
    </div>
  );
}

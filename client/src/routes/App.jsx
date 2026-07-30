import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import CustomerLayout from "../ui/layouts/CustomerLayout";
import AdminLayout from "../ui/layouts/AdminLayout";
import LoginPage from "../ui/pages/auth/LoginPage";
import RegisterPage from "../ui/pages/auth/RegisterPage";
import HomePage from "../ui/pages/customer/HomePage";
import ProductListPage from "../ui/pages/customer/ProductListPage";
import ProductDetailPage from "../ui/pages/customer/ProductDetailPage";
import CartPage from "../ui/pages/customer/CartPage";
import CheckoutPage from "../ui/pages/customer/CheckoutPage";
import PaymentPage from "../ui/pages/customer/PaymentPage";
import PaymentResultPage from "../ui/pages/customer/PaymentResultPage";
import OrdersPage from "../ui/pages/customer/OrdersPage";
import TransactionHistoryPage from "../ui/pages/customer/TransactionHistoryPage";
import OrderDetailPage from "../ui/pages/customer/OrderDetailPage";
import ProfilePage from "../ui/pages/customer/ProfilePage";
import AdminDashboardPage from "../ui/pages/admin/AdminDashboardPage";
import AdminProductsPage from "../ui/pages/admin/AdminProductsPage";
import AdminOrdersPage from "../ui/pages/admin/AdminOrdersPage";
import AdminTransactionsPage from "../ui/pages/admin/AdminTransactionsPage";
import AdminInventoryPage from "../ui/pages/admin/AdminInventoryPage";
import AdminCustomersPage from "../ui/pages/admin/AdminCustomersPage";
import { RequireAdmin, RequireAuth } from "../ui/shared/Guards";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<CustomerLayout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductListPage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route
          path="checkout"
          element={
            <RequireAuth>
              <CheckoutPage />
            </RequireAuth>
          }
        />
        <Route
          path="payment/result"
          element={
            <RequireAuth>
              <PaymentResultPage />
            </RequireAuth>
          }
        />
        <Route
          path="payment/:orderId"
          element={
            <RequireAuth>
              <PaymentPage />
            </RequireAuth>
          }
        />
        <Route
          path="orders"
          element={
            <RequireAuth>
              <OrdersPage />
            </RequireAuth>
          }
        />
        <Route
          path="orders/:id"
          element={
            <RequireAuth>
              <OrderDetailPage />
            </RequireAuth>
          }
        />
        <Route
          path="transactions"
          element={
            <RequireAuth>
              <TransactionHistoryPage />
            </RequireAuth>
          }
        />
        <Route
          path="profile"
          element={
            <RequireAuth>
              <ProfilePage />
            </RequireAuth>
          }
        />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
      </Route>

      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="transactions" element={<AdminTransactionsPage />} />
        <Route path="inventory" element={<AdminInventoryPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}


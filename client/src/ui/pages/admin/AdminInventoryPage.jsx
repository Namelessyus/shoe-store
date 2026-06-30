import React from "react";
import AdminProductsPage from "./AdminProductsPage";

export default function AdminInventoryPage() {
  return (
    <div className="space-y-2">
      <div className="text-sm text-gray-600">Inventory management (inline stock edit) is available in the Products table below.</div>
      <AdminProductsPage />
    </div>
  );
}


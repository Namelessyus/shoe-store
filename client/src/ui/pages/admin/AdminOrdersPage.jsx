import React, { useEffect, useState } from "react";
import { listAllOrders, updateOrderStatus } from "../../../api/orders";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const res = await listAllOrders({ page: 1, limit: 50, status: statusFilter || undefined });
      setOrders(res.data.orders || []);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, [statusFilter]);

  async function setStatus(orderId, status) {
    setError("");
    try {
      await updateOrderStatus(orderId, { status });
      await refresh();
    } catch (e) {
      setError(e?.response?.data?.message || "Update failed");
    }
  }

  function renderAddress(addr) {
    if (!addr) return <span className="text-gray-500">Not provided</span>;
    return (
      <div>
        {addr.full_name ? <div>{addr.full_name}</div> : null}
        {addr.phone ? <div>{addr.phone}</div> : null}
        {addr.address ? <div>{addr.address}</div> : null}
        {addr.city ? <div>{addr.city}</div> : null}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">Orders</h1>
        <select className="rounded border px-3 py-2 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All</option>
          {["Pending", "Processed", "Shipped", "Delivered", "Cancelled"].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      {error ? <div className="text-sm text-red-700">{error}</div> : null}
      {loading ? (
        <div className="text-sm text-gray-600">Loading...</div>
      ) : (
        <div className="rounded border">
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-50 text-left text-xs text-gray-600">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3">Update</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <React.Fragment key={o.order_id}>
                  <tr className="border-b last:border-b-0">
                    <td className="p-3">#{o.order_id}</td>
                    <td className="p-3">{o.name}</td>
                    <td className="p-3">Rs {Number(o.total_amount).toLocaleString()}</td>
                    <td className="p-3">{o.status}</td>
                    <td className="p-3">
                      <select className="rounded border px-2 py-1 text-sm" value={o.status} onChange={(e) => setStatus(o.order_id, e.target.value)}>
                        {["Pending", "Processed", "Shipped", "Delivered", "Cancelled"].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      <button
                        className="text-blue-600"
                        onClick={() => setExpandedId(expandedId === o.order_id ? null : o.order_id)}
                      >
                        {expandedId === o.order_id ? "Hide addresses" : "View addresses"}
                      </button>
                    </td>
                  </tr>
                  {expandedId === o.order_id ? (
                    <tr className="border-b bg-gray-50 last:border-b-0">
                      <td className="p-3" colSpan={6}>
                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <div className="text-xs font-semibold text-gray-600">Shipping Address</div>
                            <div className="mt-1 text-gray-700">{renderAddress(o.shipping_address)}</div>
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-gray-600">Billing Address</div>
                            <div className="mt-1 text-gray-700">{renderAddress(o.billing_address)}</div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </React.Fragment>
              ))}
              {orders.length === 0 ? (
                <tr>
                  <td className="p-6 text-sm text-gray-600" colSpan={6}>
                    No orders.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}


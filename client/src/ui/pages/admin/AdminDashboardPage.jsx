import React, { useEffect, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { getStats } from "../../../api/dashboard";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await getStats();
        if (!cancelled) setStats(res.data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <div className="text-sm text-gray-600">Loading stats...</div>;
  if (!stats) return <div className="text-sm text-gray-600">No data.</div>;

  return (
    
    <div className="space-y-4">
      
      <h1 className="text-lg font-semibold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded border p-3">
          <div className="text-xs text-gray-600">Revenue</div>
          <div className="text-lg font-semibold">Rs {Number(stats.revenue || 0).toLocaleString()}</div>
        </div>
        <div className="rounded border p-3">
          <div className="text-xs text-gray-600">Orders</div>
          <div className="text-lg font-semibold">{stats.orders || 0}</div>
        </div>
        <div className="rounded border p-3">
          <div className="text-xs text-gray-600">Customers</div>
          <div className="text-lg font-semibold">{stats.customers || 0}</div>
        </div>
        <div className="rounded border p-3">
          <div className="text-xs text-gray-600">Low Stock</div>
          <div className="text-lg font-semibold">{stats.low_stock || 0}</div>
        </div>
      </div>

      <div className="rounded border">
        <div className="border-b bg-gray-50 p-3 text-sm font-semibold">Recent Orders</div>
        <table className="w-full text-sm">
          <thead className="border-b text-left text-xs text-gray-600">
            <tr>
              <th className="p-3">Order</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Total</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {(stats.recent_orders || []).map((o) => (
              <tr key={o.order_id} className="border-b last:border-b-0">
                <td className="p-3">#{o.order_id}</td>
                <td className="p-3">{o.name}</td>
                <td className="p-3">Rs {Number(o.total_amount).toLocaleString()}</td>
                <td className="p-3">{o.status}</td>
              </tr>
            ))}
            {(stats.recent_orders || []).length === 0 ? (
              <tr>
                <td className="p-6 text-sm text-gray-600" colSpan={4}>
                  No recent orders.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}


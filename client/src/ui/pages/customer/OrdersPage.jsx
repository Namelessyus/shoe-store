import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { myOrders } from "../../../api/orders";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await myOrders();
        if (!cancelled) setOrders(res.data.orders || []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">My Orders</h1>
      {loading ? (
        <div className="text-sm text-gray-600">Loading...</div>
      ) : (
        <div className="rounded border bg-white">
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-50 text-left text-xs text-gray-600">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Date</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.order_id} className="border-b last:border-b-0">
                  <td className="p-3">#{o.order_id}</td>
                  <td className="p-3">{new Date(o.order_date).toLocaleDateString()}</td>
                  <td className="p-3">Rs {Number(o.total_amount).toLocaleString()}</td>
                  <td className="p-3">{o.status}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <Link to={`/orders/${o.order_id}`} className="text-slateblue font-semibold hover:underline">
                        View
                      </Link>
                      {o.status === "Pending" ? (
                        <Link to={`/payment/${o.order_id}`} className="text-slateblue font-semibold hover:underline">
                          Pay Now
                        </Link>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              {orders.length === 0 ? (
                <tr>
                  <td className="p-6 text-sm text-gray-600" colSpan={5}>
                    No orders yet.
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

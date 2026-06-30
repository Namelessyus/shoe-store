import React, { useEffect, useState } from "react";
import { listCustomers } from "../../../api/users";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await listCustomers();
        if (!cancelled) setCustomers(res.data.customers || []);
      } catch (e) {
        if (!cancelled) setError(e?.response?.data?.message || "Failed to load customers");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Customers</h1>
      {error ? <div className="text-sm text-red-700">{error}</div> : null}
      {loading ? (
        <div className="text-sm text-gray-600">Loading...</div>
      ) : (
        <div className="rounded border">
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-50 text-left text-xs text-gray-600">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Orders</th>
                <th className="p-3">Join Date</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.user_id} className="border-b last:border-b-0">
                  <td className="p-3">{c.name}</td>
                  <td className="p-3">{c.email}</td>
                  <td className="p-3">{c.order_count}</td>
                  <td className="p-3">{new Date(c.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {customers.length === 0 ? (
                <tr>
                  <td className="p-6 text-sm text-gray-600" colSpan={4}>
                    No customers.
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


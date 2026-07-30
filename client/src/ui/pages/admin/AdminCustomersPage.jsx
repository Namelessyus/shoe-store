import React, { useEffect, useState } from "react";
import { deleteCustomer, listCustomers, restoreCustomer } from "../../../api/users";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function flashSuccess(message) {
    setSuccess(message);
    setTimeout(() => setSuccess(""), 3000);
  }

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const res = await listCustomers();
      setCustomers(res.data.customers || []);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load customers");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function onDelete(c) {
    if (!confirm(`Delete ${c.name}'s account? Their order history will still be kept.`)) return;
    setError("");
    try {
      await deleteCustomer(c.user_id);
      await refresh();
      flashSuccess("Customer deleted successfully!");
    } catch (e) {
      setError(e?.response?.data?.message || "Delete failed");
    }
  }

  async function onRestore(c) {
    if (!confirm(`Restore ${c.name}'s account?`)) return;
    setError("");
    try {
      await restoreCustomer(c.user_id);
      await refresh();
      flashSuccess("Customer restored successfully!");
    } catch (e) {
      setError(e?.response?.data?.message || "Restore failed");
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Customers</h1>
      {error ? <div className="text-sm text-red-700">{error}</div> : null}
      {success ? <div className="text-sm text-green-700">{success}</div> : null}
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
                <th className="p-3">Status</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.user_id} className="border-b last:border-b-0">
                  <td className="p-3">
                    {c.name}
                    {c.is_deleted ? (
                      <span className="ml-2 rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-600">Deleted</span>
                    ) : null}
                  </td>
                  <td className="p-3">{c.email}</td>
                  <td className="p-3">{c.order_count}</td>
                  <td className="p-3">{new Date(c.created_at).toLocaleDateString()}</td>
                  <td className="p-3">{c.is_deleted ? "Deleted" : "Active"}</td>
                  <td className="p-3">
                    {c.is_deleted ? (
                      <button className="text-green-600" onClick={() => onRestore(c)}>
                        Restore
                      </button>
                    ) : (
                      <button className="text-red-600" onClick={() => onDelete(c)}>
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {customers.length === 0 ? (
                <tr>
                  <td className="p-6 text-sm text-gray-600" colSpan={6}>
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

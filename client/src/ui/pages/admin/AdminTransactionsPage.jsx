import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { allTransactions } from "../../../api/payments";

const STATUS_STYLES = {
  Completed: "bg-green-100 text-green-700",
  Pending: "bg-yellow-100 text-yellow-700",
  Failed: "bg-red-100 text-red-700",
};

function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || "bg-gray-100 text-gray-700";
  return (
    <span className={`inline-flex items-center rounded-xl px-2 py-0.5 text-xs font-semibold ${style}`}>
      {status}
    </span>
  );
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await allTransactions();
        if (!cancelled) setTransactions(res.data.transactions || []);
      } catch (err) {
        if (!cancelled) {
          setError(err?.response?.data?.message || "Failed to load transactions");
        }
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
      <h1 className="text-lg font-semibold">Transactions</h1>
      {error ? <div className="text-sm text-red-700">{error}</div> : null}
      {loading ? (
        <div className="text-sm text-gray-600">Loading...</div>
      ) : (
        <div className="rounded border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-50 text-left text-xs text-gray-600">
              <tr>
                <th className="p-3">Transaction</th>
                <th className="p-3">Order</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Method</th>
                <th className="p-3">Status</th>
                <th className="p-3">Khalti pidx</th>
                <th className="p-3">Khalti Txn ID</th>
                <th className="p-3">Paid At</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <React.Fragment key={t.transaction_id}>
                  <tr className="border-b last:border-b-0">
                    <td className="p-3 text-xs text-gray-600">{t.transaction_id}</td>
                    <td className="p-3">
                      {t.order_id ? (
                        <Link to={`/admin/orders`} className="text-slateblue font-semibold hover:underline">
                          #{t.order_id}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="p-3">
                      <div>{t.customer_name || "—"}</div>
                      <div className="text-xs text-gray-500">{t.customer_email || ""}</div>
                    </td>
                    <td className="p-3">Rs {Number(t.amount).toLocaleString()}</td>
                    <td className="p-3">{t.payment_method}</td>
                    <td className="p-3">
                      <StatusBadge status={t.payment_status} />
                    </td>
                    <td className="p-3 text-xs text-gray-600">{t.khalti_pidx || "—"}</td>
                    <td className="p-3 text-xs text-gray-600">{t.khalti_transaction_id || "—"}</td>
                    <td className="p-3 text-xs text-gray-600">
                      {t.paid_at ? new Date(t.paid_at).toLocaleString() : "—"}
                    </td>
                    <td className="p-3">
                      <button
                        className="text-blue-600"
                        onClick={() => setExpandedId(expandedId === t.transaction_id ? null : t.transaction_id)}
                      >
                        {expandedId === t.transaction_id ? "Hide details" : "View details"}
                      </button>
                    </td>
                  </tr>
                  {expandedId === t.transaction_id ? (
                    <tr className="border-b bg-gray-50 last:border-b-0">
                      <td className="p-3" colSpan={10}>
                        <div className="text-xs font-semibold text-gray-600">
                          Raw gateway callback data ({(t.gateway_callbacks || []).length} received)
                        </div>
                        {(t.gateway_callbacks || []).length === 0 ? (
                          <div className="mt-1 text-sm text-gray-500">No callback data recorded.</div>
                        ) : (
                          <div className="mt-2 space-y-2">
                            {t.gateway_callbacks.map((cb, idx) => (
                              <div key={idx} className="rounded border bg-white p-2">
                                <div className="text-xs text-gray-600">
                                  {cb.method} · {cb.received_at ? new Date(cb.received_at).toLocaleString() : ""}
                                </div>
                                <pre className="mt-1 overflow-x-auto text-xs text-gray-700">
                                  {JSON.stringify(cb.data, null, 2)}
                                </pre>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  ) : null}
                </React.Fragment>
              ))}
              {transactions.length === 0 ? (
                <tr>
                  <td className="p-6 text-sm text-gray-600" colSpan={10}>
                    No transactions yet.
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

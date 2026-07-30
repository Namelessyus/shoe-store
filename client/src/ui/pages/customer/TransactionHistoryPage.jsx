import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { myTransactions } from "../../../api/payments";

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

export default function TransactionHistoryPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await myTransactions();
        if (!cancelled) setTransactions(res.data.transactions || []);
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.response?.data?.message || "Unable to load transaction history.",
          );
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
    <div className="space-y-3">
      <h1 className="text-xl font-semibold text-midnight">Transaction History</h1>
      {loading ? (
        <div className="text-sm text-gray-600">Loading...</div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <div className="ss-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-paleslate bg-white/40 text-left text-xs text-gray-600">
              <tr>
                <th className="p-3">Transaction</th>
                <th className="p-3">Order</th>
                <th className="p-3">Date</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Method</th>
                <th className="p-3">Status</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.transaction_id} className="border-b border-paleslate/60 last:border-b-0">
                  <td className="p-3 text-xs text-gray-600">
                    {t.khalti_transaction_id || t.khalti_pidx || "—"}
                  </td>
                  <td className="p-3">#{t.order_id}</td>
                  <td className="p-3">
                    {t.paid_at
                      ? new Date(t.paid_at).toLocaleString()
                      : new Date(t.created_at).toLocaleString()}
                  </td>
                  <td className="p-3">Rs {Number(t.amount).toLocaleString()}</td>
                  <td className="p-3">{t.payment_method}</td>
                  <td className="p-3">
                    <StatusBadge status={t.payment_status} />
                  </td>
                  <td className="p-3">
                    {t.order_id ? (
                      <Link to={`/orders/${t.order_id}`} className="ss-link">
                        View Order
                      </Link>
                    ) : null}
                  </td>
                </tr>
              ))}
              {transactions.length === 0 ? (
                <tr>
                  <td className="p-6 text-sm text-gray-600" colSpan={7}>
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

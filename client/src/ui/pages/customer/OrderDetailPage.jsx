import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { cancelOrder, getOrder } from "../../../api/orders";

export default function OrderDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  async function refresh() {
    const res = await getOrder(id);
    setData(res.data);
  }

  useEffect(() => {
    refresh().catch(() => setData(null));
  }, [id]);

  async function onCancel() {
    setError("");
    setCancelling(true);
    try {
      await cancelOrder(id);
      await refresh();
    } catch (err) {
      setError(err?.response?.data?.message || "Cancel failed");
    } finally {
      setCancelling(false);
    }
  }

  if (!data) return <div className="p-6 text-sm text-gray-600">Loading...</div>;
  const { order, items, payment } = data;

  return (
    <div className="space-y-4">
      <div className="rounded border bg-white p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-sm text-gray-600">Order</div>
            <div className="text-xl font-semibold">#{order.order_id}</div>
            <div className="mt-1 text-sm text-gray-600">{new Date(order.order_date).toLocaleString()}</div>
          </div>
          <div className="text-right">
            <div className="text-sm">Status: <span className="font-semibold">{order.status}</span></div>
            <div className="text-sm">Payment: <span className="font-semibold">{payment?.payment_status || "N/A"}</span></div>
            {order.status === "Pending" ? (
              <button disabled={cancelling} onClick={onCancel} className="mt-2 rounded border px-3 py-1 text-sm disabled:opacity-60">
                {cancelling ? "Cancelling..." : "Cancel Order"}
              </button>
            ) : null}
          </div>
        </div>
        {error ? <div className="mt-3 rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">{error}</div> : null}
      </div>

      <div className="rounded border bg-white p-4">
        <h2 className="text-sm font-semibold">Items</h2>
        <div className="mt-3 space-y-3">
          {items.map((it) => (
            <div key={it.order_item_id} className="flex items-center justify-between gap-3 rounded border p-3">
              <div className="flex items-center gap-3">
                <img src={it.image_url} alt={it.product_name} className="h-12 w-12 rounded object-cover" />
                <div>
                  <div className="text-sm font-semibold">{it.product_name}</div>
                  <div className="text-xs text-gray-600">
                    Rs {Number(it.price).toLocaleString()} × {it.quantity}
                  </div>
                </div>
              </div>
              <div className="text-sm font-semibold">Rs {(Number(it.price) * it.quantity).toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, XCircle, Copy, Check, Receipt } from "lucide-react";
import { getPaymentByOrderId } from "../../../api/payments";

function CopyableValue({ value }) {
  const [copied, setCopied] = useState(false);
  if (!value) return <span className="text-midnight/40">—</span>;

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard not available; ignore
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      className="group inline-flex max-w-full items-center gap-1.5 rounded-md px-1.5 py-0.5 -mr-1.5 text-right hover:bg-black/5"
      title="Copy"
    >
      <span className="truncate font-mono text-xs text-midnight">{value}</span>
      {copied ? (
        <Check size={13} className="shrink-0 text-green-600" />
      ) : (
        <Copy size={13} className="shrink-0 text-midnight/30 group-hover:text-midnight/60" />
      )}
    </button>
  );
}

function Row({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <span className="text-sm text-midnight/60">{label}</span>
      <span className="text-sm font-semibold text-midnight text-right">{children}</span>
    </div>
  );
}

export default function PaymentResultPage() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const status = params.get("status");
  const orderId = params.get("order_id");
  const success = status === "success";

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(success && Boolean(orderId));

  useEffect(() => {
    if (!success || !orderId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await getPaymentByOrderId(orderId);
        if (!cancelled) setPayment(res.data.payment || null);
      } catch {
        // If this fails the payment still went through server-side;
        // we just won't have the extra details to show here.
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [success, orderId]);

  if (!success) {
    return (
      <div className="mx-auto max-w-md">
        <div className="ss-card overflow-hidden">
          <div className="flex flex-col items-center gap-3 border-b border-paleslate/70 bg-red-50/60 px-6 py-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <XCircle size={36} className="text-red-600" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-midnight">Payment Failed</h1>
              <p className="mt-1 text-sm text-midnight/60">
                We couldn't complete or verify this payment.
              </p>
            </div>
          </div>
          <div className="px-6 py-5 text-center text-xs text-midnight/50">
            If any amount was deducted from your account, it will be refunded
            automatically, or you can contact support with your order number.
          </div>
          <div className="flex gap-3 border-t border-paleslate/70 px-6 py-4">
            {orderId ? (
              <Link to={`/orders/${orderId}`} className="ss-btn-outline flex-1 text-center">
                View Order
              </Link>
            ) : null}
            <Link to="/orders" className="ss-btn-primary flex-1 text-center">
              View Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="ss-card overflow-hidden">
        {/* Header */}
        <div className="flex flex-col items-center gap-3 bg-gradient-to-b from-green-50 to-transparent px-6 pt-8 pb-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 size={36} className="text-green-600" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-midnight">Payment Successful</h1>
            <p className="mt-1 text-sm text-midnight/60">
              Your order has been confirmed and is being processed.
            </p>
          </div>
          {loading ? (
            <div className="mt-2 h-9 w-36 animate-pulse rounded-lg bg-midnight/10" />
          ) : (
            <div className="mt-1 text-3xl font-bold tracking-tight text-midnight">
              {payment ? `Rs ${Number(payment.amount).toLocaleString()}` : ""}
            </div>
          )}
        </div>

        {/* Perforated divider, receipt-style */}
        <div className="relative border-t border-dashed border-paleslate">
          <div className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-linen" />
          <div className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-linen" />
        </div>

        {/* Details */}
        <div className="divide-y divide-paleslate/60 px-6">
          {loading ? (
            <div className="space-y-3 py-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-4 w-full animate-pulse rounded bg-midnight/10" />
              ))}
            </div>
          ) : payment ? (
            <>
              <Row label="Status">
                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                  {payment.payment_status}
                </span>
              </Row>
              <Row label="Payment Method">{payment.payment_method || "—"}</Row>
              <Row label="Paid At">
                {payment.paid_at ? new Date(payment.paid_at).toLocaleString() : "—"}
              </Row>
              <Row label="Order ID">
                <CopyableValue value={orderId} />
              </Row>
              <Row label="Payment ID (pidx)">
                <CopyableValue value={payment.khalti_pidx} />
              </Row>
              <Row label="Transaction ID">
                <CopyableValue value={payment.khalti_transaction_id} />
              </Row>
            </>
          ) : (
            <div className="py-4 text-sm text-midnight/50">
              Payment confirmed. Details couldn't be loaded right now.
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 border-t border-paleslate/70 px-6 py-4">
          {orderId ? (
            <Link to={`/orders/${orderId}`} className="ss-btn-outline flex-1 text-center">
              View Order
            </Link>
          ) : (
            <Link to="/orders" className="ss-btn-outline flex-1 text-center">
              View My Orders
            </Link>
          )}
          <Link to="/transactions" className="ss-btn-primary flex-1 text-center inline-flex items-center justify-center gap-1.5">
            <Receipt size={15} />
            Transactions
          </Link>
        </div>
      </div>
    </div>
  );
}

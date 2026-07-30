import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { getProduct } from "../../../api/products";
import { createReview, deleteReview, updateReview } from "../../../api/reviews";
import { useAuth } from "../../../context/AuthContext";
import { useCart } from "../../../context/CartContext";

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [data, setData] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [qty, setQty] = useState(1);
  const [cartError, setCartError] = useState("");
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [reviewError, setReviewError] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);

  const alreadyReviewed = useMemo(() => reviews.some((r) => r.user_id === user?.user_id), [reviews, user]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await getProduct(id);
      if (cancelled) return;
      setData(res.data.product);
      setReviews(res.data.reviews || []);
    })().catch(() => {
      if (!cancelled) setData(null);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function submitReview(e) {
    e.preventDefault();
    setReviewError("");
    setReviewSubmitting(true);
    try {
      if (editingReviewId) {
        await updateReview(editingReviewId, reviewForm);
      } else {
        await createReview(id, reviewForm);
      }
      const res = await getProduct(id);
      setData(res.data.product);
      setReviews(res.data.reviews || []);
      setReviewForm({ rating: 5, comment: "" });
      setEditingReviewId(null);
    } catch (err) {
      setReviewError(err?.response?.data?.message || "Failed to submit review");
    } finally {
      setReviewSubmitting(false);
    }
  }

  function startEditReview(review) {
    setReviewError("");
    setEditingReviewId(review.review_id);
    setReviewForm({ rating: review.rating, comment: review.comment || "" });
  }

  function cancelEditReview() {
    setEditingReviewId(null);
    setReviewError("");
    setReviewForm({ rating: 5, comment: "" });
  }

  async function onDeleteReview(review) {
    if (!confirm("Delete your review?")) return;
    setReviewError("");
    try {
      await deleteReview(review.review_id);
      const res = await getProduct(id);
      setData(res.data.product);
      setReviews(res.data.reviews || []);
      if (editingReviewId === review.review_id) cancelEditReview();
    } catch (err) {
      setReviewError(err?.response?.data?.message || "Failed to delete review");
    }
  }

  if (!data) return <div className="p-6 text-sm text-gray-600">Loading...</div>;

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="rounded border bg-white p-4">
        <img src={data.image_url} alt={data.name} className="h-80 w-full rounded object-cover" />
      </div>
      <div className="rounded border bg-white p-6">
        <div className="text-xs text-gray-600">{data.category_name}</div>
        <h1 className="mt-1 text-2xl font-semibold">{data.name}</h1>
        <div className="mt-2 text-sm text-gray-600">
          ⭐ {Number(data.avg_rating || 0).toFixed(1)} ({data.review_count || 0} reviews)
        </div>
        <div className="mt-4 text-xl font-semibold">Rs {Number(data.price).toLocaleString()}</div>
        <div className="mt-1 text-sm text-gray-600">{Number(data.stock) > 0 ? `${data.stock} in stock` : "Out of stock"}</div>
        {cartError ? <div className="mt-2 rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">{cartError}</div> : null}

        <div className="mt-4 flex items-center gap-3">
          <label className="text-sm text-gray-700">Qty</label>
          <input
            type="number"
            min={1}
            max={data.stock}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Math.min(Number(e.target.value || 1), Number(data.stock) || 1)))}
            className="w-20 rounded border px-3 py-2 text-sm"
          />
          <button
            disabled={Number(data.stock) <= 0}
            onClick={() => {
              const result = addToCart(data, qty);
              setCartError(result.ok ? "" : result.message);
            }}
            className="rounded-2xl px-4 py-2 text-sm text-white disabled:opacity-60 ss-btn-primary"
          >
            Add to Cart
          </button>
        </div>

        <div className="mt-6">
          <h2 className="text-sm font-semibold">Description</h2>
          <p className="mt-2 text-sm text-gray-700">{data.description}</p>
        </div>
      </div>

      <div className="md:col-span-2 rounded border bg-white p-6">
        <h2 className="text-lg font-semibold">Reviews</h2>
        <div className="mt-3 space-y-3">
          {reviews.length === 0 ? <div className="text-sm text-gray-600">No reviews yet.</div> : null}
          {reviews.map((r) => (
            <div key={r.review_id} className="rounded border p-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold">{r.reviewer_name}</div>
                <div className="text-xs text-gray-600">{new Date(r.created_at).toLocaleDateString()}</div>
              </div>
              <div className="mt-1 text-sm">{"⭐".repeat(r.rating)}</div>
              {r.comment ? <div className="mt-2 text-sm text-gray-700">{r.comment}</div> : null}
              {user && r.user_id === user.user_id ? (
                <div className="mt-2 flex gap-3">
                  <button type="button" onClick={() => startEditReview(r)} className="text-xs font-semibold text-slateblue hover:underline">
                    Edit
                  </button>
                  <button type="button" onClick={() => onDeleteReview(r)} className="text-xs font-semibold text-red-600 hover:underline">
                    Delete
                  </button>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold">{editingReviewId ? "Edit your review" : "Leave a review"}</h3>
          {!user ? (
            <div className="mt-2 text-sm text-gray-600">Login to submit a review.</div>
          ) : !editingReviewId && alreadyReviewed ? (
            <div className="mt-2 text-sm text-gray-600">You already reviewed this product.</div>
          ) : (
            <form onSubmit={submitReview} className="mt-3 grid gap-3 md:grid-cols-3">
              <div>
                <label className="text-xs text-gray-600">Rating</label>
                <select
                  className="mt-1 w-full rounded border px-3 py-2 text-sm"
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm((p) => ({ ...p, rating: Number(e.target.value) }))}
                >
                  {[5, 4, 3, 2, 1].map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="text-xs text-gray-600">Comment</label>
                <input
                  className="mt-1 w-full rounded border px-3 py-2 text-sm"
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((p) => ({ ...p, comment: e.target.value }))}
                  placeholder="Short comment..."
                />
              </div>
              {reviewError ? <div className="md:col-span-3 rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">{reviewError}</div> : null}
              <div className="md:col-span-3">
                <button disabled={reviewSubmitting} className="rounded-2xl px-4 py-2 text-sm text-white disabled:opacity-60 ss-btn-primary">
                  {reviewSubmitting ? "Submitting..." : editingReviewId ? "Update Review" : "Submit Review"}
                </button>
                {editingReviewId ? (
                  <button type="button" onClick={cancelEditReview} className="ml-3 rounded border px-4 py-2 text-sm">
                    Cancel
                  </button>
                ) : null}
                <div className="mt-2 text-xs text-gray-500">
                  Note: You can only review after a Delivered order containing this product.
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

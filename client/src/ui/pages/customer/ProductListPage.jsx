import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listCategories } from "../../../api/categories";
import { listProducts } from "../../../api/products";
import { useCart } from "../../../context/CartContext";

export default function ProductListPage() {
  const { addToCart } = useCart();
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState({ category: "", search: "", sort: "newest", page: 1, limit: 10 });
  const [data, setData] = useState({ products: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const totalPages = useMemo(() => Math.max(1, Math.ceil((data.total || 0) / query.limit)), [data.total, query.limit]);

  useEffect(() => {
    (async () => {
      try {
        const res = await listCategories();
        setCategories(res.data.categories || []);
      } catch (e) {
        setCategories([]);
      }
    })();
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await listProducts(query);
        if (!cancelled) setData(res.data);
      } catch (e) {
        if (!cancelled) setData({ products: [], total: 0 });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [query]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-paleslate bg-white/70 backdrop-blur-sm p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div>
            <label className="text-xs text-gray-600">Category</label>
            <select
              className="mt-1 w-full rounded-xl border border-paleslate bg-white/60 px-3 py-2 text-sm"
              value={query.category}
              onChange={(e) => setQuery((p) => ({ ...p, category: e.target.value, page: 1 }))}
            >
              <option value="">All</option>
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_name}>
                  {c.category_name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-gray-600">Search</label>
            <input
              className="mt-1 w-full rounded-xl border border-paleslate bg-white/60 px-3 py-2 text-sm"
              value={query.search}
              onChange={(e) => setQuery((p) => ({ ...p, search: e.target.value, page: 1 }))}
              placeholder="Search shoes..."
            />
          </div>
          <div>
            <label className="text-xs text-gray-600">Sort</label>
            <select
              className="mt-1 w-full rounded-xl border border-paleslate bg-white/60 px-3 py-2 text-sm"
              value={query.sort}
              onChange={(e) => setQuery((p) => ({ ...p, sort: e.target.value, page: 1 }))}
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price Low→High</option>
              <option value="price_desc">Price High→Low</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-6 text-sm text-gray-600">Loading products...</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(data.products || []).map((p) => (
            <div key={p.product_id} className="rounded-2xl border border-paleslate bg-white/70 backdrop-blur-sm p-4 hover:-translate-y-0.5 hover:shadow-sm transition">
              <img src={p.image_url} alt={p.name} className="h-44 w-full rounded-2xl object-cover" />
              <div className="mt-3 flex items-start justify-between gap-3">
                <div>
                  <Link to={`/products/${p.product_id}`} className="font-semibold hover:underline">
                    {p.name}
                  </Link>
                  <div className="text-xs text-gray-600">{p.category_name}</div>
                </div>
                <div className="text-sm font-semibold">Rs {Number(p.price).toLocaleString()}</div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div className="text-xs text-gray-600">
                  ⭐ {Number(p.avg_rating || 0).toFixed(1)} ({p.review_count || 0})
                </div>
                <button onClick={() => addToCart(p, 1)} className="rounded-xl px-3 py-1.5 text-xs font-semibold text-white transition ss-btn-primary">
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="text-xs text-gray-600">
          Page {query.page} / {totalPages} (Total {data.total || 0})
        </div>
        <div className="flex gap-2">
          <button
            className="rounded-xl border border-paleslate bg-white/60 px-3 py-1 text-sm font-semibold disabled:opacity-50 hover:bg-white transition"
            disabled={query.page <= 1}
            onClick={() => setQuery((p) => ({ ...p, page: p.page - 1 }))}
          >
            Prev
          </button>
          <button
            className="rounded-xl border border-paleslate bg-white/60 px-3 py-1 text-sm font-semibold disabled:opacity-50 hover:bg-white transition"
            disabled={query.page >= totalPages}
            onClick={() => setQuery((p) => ({ ...p, page: p.page + 1 }))}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

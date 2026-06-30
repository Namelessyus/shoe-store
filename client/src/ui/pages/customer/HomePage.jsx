import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listProducts } from "../../../api/products";

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await listProducts({ page: 1, limit: 6, sort: "newest" });
        if (!cancelled) setFeatured(res.data.products || []);
      } catch (e) {
        if (!cancelled) setFeatured([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl border border-paleslate bg-white/60 backdrop-blur-sm p-8 md:p-12 shadow-sm">
        <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full bg-periwinkle/40 blur-3xl animate-floaty" />
        <div className="pointer-events-none absolute -left-28 -bottom-28 h-80 w-80 rounded-full bg-slateblue/25 blur-3xl animate-floaty" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 ss-hero bg-gradient-to-r from-midnight via-slateblue to-periwinkle" />

        <div className="relative grid grid-cols-1 items-center gap-8 md:grid-cols-2">
          <div>
            <div className="inline-flex items-center rounded-full border border-paleslate bg-white/70 px-3 py-1 text-xs text-midnight">
              New season • Women’s collection
            </div>
            <h1 className="mt-4 text-3xl font-semibold leading-tight text-midnight md:text-5xl">
              Step into style.
              <span className="block text-slateblue">Comfort built for every day.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm text-midnight/70 md:text-base">
              Discover sports, casual, and formal shoes curated for women. Add to cart, checkout, and complete a mock payment in minutes.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/products" className="rounded-2xl px-5 py-2.5 text-sm font-semibold text-white transition ss-btn-primary shadow">
                Shop Now
              </Link>
              <Link
                to="/products?sort=price_asc"
                className="rounded-2xl border border-paleslate bg-white/70 px-5 py-2.5 text-sm font-semibold text-midnight hover:bg-white transition"
              >
                Best Deals
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-3 text-xs text-midnight/70">
              <div className="rounded-2xl border border-paleslate bg-white/70 p-3">
                <div className="text-sm font-semibold text-midnight">Rs 150</div>
                <div className="mt-1">Flat shipping</div>
              </div>
              <div className="rounded-2xl border border-paleslate bg-white/70 p-3">
                <div className="text-sm font-semibold text-midnight">Secure</div>
                <div className="mt-1">JWT cookies</div>
              </div>
              <div className="rounded-2xl border border-paleslate bg-white/70 p-3">
                <div className="text-sm font-semibold text-midnight">Easy</div>
                <div className="mt-1">Mock payments</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 rounded-3xl bg-white/30" />
            <div className="relative grid gap-3 rounded-2xl border border-paleslate bg-white/70 p-4">
              <div className="text-xs text-midnight/70">Trending right now</div>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/products?category=Sports"
                  className="group rounded-2xl border border-paleslate bg-gradient-to-br from-white/80 to-linen/80 p-4 hover:shadow-sm transition"
                >
                  <div className="text-sm font-semibold text-midnight">Sports</div>
                  <div className="mt-1 text-xs text-midnight/70">Run • Train • Recover</div>
                  <div className="mt-3 text-xs font-semibold text-slateblue group-hover:underline">Explore →</div>
                </Link>
                <Link
                  to="/products?category=Casual"
                  className="group rounded-2xl border border-paleslate bg-gradient-to-br from-white/80 to-linen/80 p-4 hover:shadow-sm transition"
                >
                  <div className="text-sm font-semibold text-midnight">Casual</div>
                  <div className="mt-1 text-xs text-midnight/70">Everyday staples</div>
                  <div className="mt-3 text-xs font-semibold text-slateblue group-hover:underline">Explore →</div>
                </Link>
                <Link
                  to="/products?category=Formal"
                  className="group col-span-2 rounded-2xl border border-paleslate bg-gradient-to-br from-white/80 to-linen/80 p-4 hover:shadow-sm transition"
                >
                  <div className="text-sm font-semibold text-midnight">Formal</div>
                  <div className="mt-1 text-xs text-midnight/70">Office-ready elegance</div>
                  <div className="mt-3 text-xs font-semibold text-slateblue group-hover:underline">Explore →</div>
                </Link>
              </div>
              <div className="text-xs text-midnight/60">
                Tip: login as admin to upload real product photos and manage inventory.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">New arrivals</h2>
            <p className="mt-1 text-sm text-midnight/70">Fresh picks added recently.</p>
          </div>
          <Link to="/products" className="text-sm font-semibold text-slateblue hover:underline">
            View all
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-paleslate bg-white/70 p-4">
                <div className="h-44 w-full animate-pulse rounded bg-gray-200" />
                <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-gray-200" />
                <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-gray-200" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <Link
                key={p.product_id}
                to={`/products/${p.product_id}`}
                className="group rounded-2xl border border-paleslate bg-white/70 p-4 hover:shadow-sm transition hover:-translate-y-0.5"
              >
                <img src={p.image_url} alt={p.name} className="h-44 w-full rounded object-cover" />
                <div className="mt-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold group-hover:underline">{p.name}</div>
                    <div className="text-xs text-midnight/70">{p.category_name}</div>
                  </div>
                  <div className="text-sm font-semibold">Rs {Number(p.price).toLocaleString()}</div>
                </div>
                <div className="mt-3 text-xs text-midnight/70">⭐ {Number(p.avg_rating || 0).toFixed(1)} • {p.review_count || 0} reviews</div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-paleslate bg-white/70 p-5">
          <div className="text-sm font-semibold">Curated categories</div>
          <div className="mt-1 text-sm text-midnight/70">Sports, casual, and formal — easy to filter and shop.</div>
        </div>
        <div className="rounded-2xl border border-paleslate bg-white/70 p-5">
          <div className="text-sm font-semibold">Inventory-aware checkout</div>
          <div className="mt-1 text-sm text-midnight/70">Stock is validated and deducted when an order is placed.</div>
        </div>
        <div className="rounded-2xl border border-paleslate bg-white/70 p-5">
          <div className="text-sm font-semibold">Reviews you can trust</div>
          <div className="mt-1 text-sm text-midnight/70">Reviews unlock only after a delivered purchase.</div>
        </div>
      </section>
    </div>
  );
}

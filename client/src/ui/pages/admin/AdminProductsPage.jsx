import React, { useEffect, useState } from "react";
import { createProduct, deactivateProduct, listProducts, updateProduct } from "../../../api/products";
import { listCategories } from "../../../api/categories";

function toFormData(values) {
  const fd = new FormData();
  Object.entries(values).forEach(([k, v]) => {
    if (typeof v === "undefined") return;
    if (v === null) return;
    fd.append(k, v);
  });
  return fd;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ name: "", description: "", price: "", stock: "", category_id: "" });
  const [image, setImage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [reactivating, setReactivating] = useState(false);

  function flashSuccess(message) {
    setSuccess(message);
    setTimeout(() => setSuccess(""), 3000);
  }

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const res = await listProducts({ page: 1, limit: 50, include_inactive: true });
      setProducts(res.data.products);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    listCategories().then((res) => setCategories(res.data.categories || [])).catch(() => setCategories([]));
  }, []);

async function onSubmit(e) {
  e.preventDefault();

  setError("");

  try {
    const fd = toFormData({
      ...form,
      image,
      is_active: reactivating ? true : undefined,
    });

    if (editingId) {
      await updateProduct(editingId, fd);
    } else {
      await createProduct(fd);
    }

    const wasReactivating = reactivating;
    const wasEditing = Boolean(editingId);

    setEditingId(null);
    setReactivating(false);

    setForm({
      name: "",
      description: "",
      price: "",
      stock: "",
      category_id: "",
    });

    setImage(null);

    await refresh();

    if (wasReactivating) {
      flashSuccess("Reactivated product successfully!");
    } else if (wasEditing) {
      flashSuccess("Product updated successfully!");
    } else {
      flashSuccess("Product added successfully!");
    }

  } catch (err) {
    setError(err?.response?.data?.message || "Operation failed");
  }
}

  async function onDeactivate(id) {
    if (!confirm("Deactivate this product?")) return;
    setError("");
    try {
      await deactivateProduct(id);
      await refresh();
      flashSuccess("Product deactivated successfully!");
    } catch (e) {
      setError(e?.response?.data?.message || "Deactivate failed");
    }
  }

  function onReactivate(p) {
    setError("");
    setEditingId(p.product_id);
    setReactivating(true);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      stock: p.stock,
      category_id: p.category_id,
    });
    setImage(null);
  }

  async function quickUpdateStock(id, stock) {
    setError("");
    try {
      const fd = toFormData({ stock });
      await updateProduct(id, fd);
      await refresh();
    } catch (e) {
      setError(e?.response?.data?.message || "Update failed");
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Products</h1>
      <form onSubmit={onSubmit} className="rounded border p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="text-xs text-gray-600">Name</label>
            <input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
          </div>
          <div>
            <label className="text-xs text-gray-600">Category</label>
            <select className="mt-1 w-full rounded border px-3 py-2 text-sm" value={form.category_id} onChange={(e) => setForm((p) => ({ ...p, category_id: e.target.value }))} required>
              <option value="">Select</option>
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_id}>
                  {c.category_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-600">Price (Rs)</label>
            <input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} required />
          </div>
          <div>
            <label className="text-xs text-gray-600">Stock</label>
            <input type="number" min={0} className="mt-1 w-full rounded border px-3 py-2 text-sm" value={form.stock} onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))} required />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-gray-600">Description</label>
            <input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} required />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-gray-600">Image</label>
            <input className="mt-1 w-full rounded border bg-white px-3 py-2 text-sm" type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} />
          </div>
        </div>
        <button className="rounded-2xl px-4 py-2 text-sm text-white ss-btn-primary">
          {reactivating ? "Reactivate Product" : editingId ? "Update Product" : "Add Product"}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setReactivating(false);

              setForm({
                name: "",
                description: "",
                price: "",
                stock: "",
                category_id: "",
              });

              setImage(null);
            }}
            className="ml-3 rounded border px-4 py-2"
          >
            Cancel
          </button>
        )}
        {reactivating ? (
          <div className="mt-2 text-sm text-gray-600">
            Review the details below, then click "Reactivate Product" to bring it back.
          </div>
        ) : null}
        {error ? <div className="mt-2 text-sm text-red-700">{error}</div> : null}
        {success ? <div className="mt-2 text-sm text-green-700">{success}</div> : null}
      </form>

      {loading ? (
        <div className="text-sm text-gray-600">Loading...</div>
      ) : (
        <div className="rounded border">
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-50 text-left text-xs text-gray-600">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Status</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.product_id} className="border-b last:border-b-0">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <img src={p.image_url} alt={p.name} className="h-10 w-10 rounded object-cover" />
                      <span className="font-semibold">{p.name}</span>
                    </div>
                  </td>
                  <td className="p-3">{p.category_name}</td>
                  <td className="p-3">Rs {Number(p.price).toLocaleString()}</td>
                  <td className="p-3">
                    <input
                      type="number"
                      min={0}
                      className="w-24 rounded border px-2 py-1 text-sm"
                      defaultValue={p.stock}
                      onBlur={(e) => quickUpdateStock(p.product_id, Math.max(0, Number(e.target.value || 0)))}
                    />
                  </td>
                  <td className="p-3">{p.is_active ? "Active" : "Inactive"}</td>
                  <td className="p-3 space-x-3">
                    <button
                      className="text-blue-600"
                      onClick={() => {
                        setEditingId(p.product_id);
                        setReactivating(false);

                        setForm({
                          name: p.name,
                          description: p.description,
                          price: p.price,
                          stock: p.stock,
                          category_id: p.category_id,
                        });

                        setImage(null);
                      }}
                    >
                      Edit
                    </button>

                    {p.is_active ? (
                      <button
                        className="text-red-600"
                        onClick={() => onDeactivate(p.product_id)}
                      >
                        Deactivate
                      </button>
                    ) : (
                      <button
                        className="text-green-600"
                        onClick={() => onReactivate(p)}
                      >
                        Reactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {products.length === 0 ? (
                <tr>
                  <td className="p-6 text-sm text-gray-600" colSpan={6}>
                    No products.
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

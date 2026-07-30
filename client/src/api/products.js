import { api } from "./axios";

export function listProducts(params) {
  return api.get("/api/products", { params });
}

export function getProduct(id) {
  return api.get(`/api/products/${id}`);
}

export function createProduct(formData) {
  return api.post("/api/products", formData, { headers: { "Content-Type": "multipart/form-data" } });
}

export function updateProduct(id, formData) {
  return api.put(`/api/products/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
}

export function deactivateProduct(id) {
  return api.delete(`/api/products/${id}`);
}

export function activateProduct(id) {
  const fd = new FormData();
  fd.append("is_active", "true");
  return api.put(`/api/products/${id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
}


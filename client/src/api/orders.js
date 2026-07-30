import { api } from "./axios";

export function createOrder(payload) {
  return api.post("/api/orders", payload);
}

export function myOrders() {
  return api.get("/api/orders/my");
}

export function getOrder(id) {
  return api.get(`/api/orders/${id}`);
}

export function cancelOrder(id) {
  return api.delete(`/api/orders/${id}`);
}

export function listAllOrders(params) {
  return api.get("/api/orders", { params });
}

export function updateOrderStatus(id, payload) {
  return api.patch(`/api/orders/${id}/status`, payload);
}


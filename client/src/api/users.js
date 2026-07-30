import { api } from "./axios";

export function listCustomers() {
  return api.get("/api/users");
}

export function getCustomer(id) {
  return api.get(`/api/users/${id}`);
}

export function updateProfile(payload) {
  return api.put("/api/users/me/profile", payload);
}

export function changePassword(payload) {
  return api.put("/api/users/me/password", payload);
}

export function deleteCustomer(id) {
  return api.delete(`/api/users/${id}`);
}

export function restoreCustomer(id) {
  return api.put(`/api/users/${id}/restore`);
}

export function deleteAccount(password) {
  return api.delete("/api/users/me", { data: { password } });
}


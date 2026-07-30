import { api } from "./axios";

export function register(payload) {
  return api.post("/api/auth/register", payload);
}

export function login(payload) {
  return api.post("/api/auth/login", payload);
}

export function logout() {
  return api.post("/api/auth/logout");
}

export function me() {
  return api.get("/api/auth/me");
}


import { api } from "./axios";

export function initiateKhaltiPayment(orderId) {
  return api.post(`/api/payments/${orderId}/khalti-initiate`);
}

export function verifyKhaltiPayment(pidx) {
  return api.post(`/api/payments/verify`, { pidx });
}

export function myTransactions() {
  return api.get(`/api/payments/history/my`);
}

export function getPaymentByOrderId(orderId) {
  return api.get(`/api/payments/${orderId}`);
}

export function allTransactions() {
  return api.get(`/api/payments/admin/all`);
}

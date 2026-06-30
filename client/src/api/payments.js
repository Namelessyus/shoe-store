import { api } from "./axios";

export function getEsewaPayload(orderId) {
  return api.get(`/api/payments/${orderId}/esewa-payload`);
}

export function verifyPaymentV2(decodedResponse) {
  return api.post(`/api/payments/verify`, decodedResponse);
}

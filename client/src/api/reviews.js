import { api } from "./axios";

export function createReview(productId, payload) {
  return api.post(`/api/reviews/${productId}`, payload);
}


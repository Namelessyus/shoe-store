import { api } from "./axios";

export function createReview(productId, payload) {
  return api.post(`/api/reviews/${productId}`, payload);
}

export function updateReview(reviewId, payload) {
  return api.put(`/api/reviews/${reviewId}`, payload);
}

export function deleteReview(reviewId) {
  return api.delete(`/api/reviews/${reviewId}`);
}


import { api } from "./axios";

export function listCategories() {
  return api.get("/api/categories");
}


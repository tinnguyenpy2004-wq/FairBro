// category.api.ts hoặc nơi định nghĩa getCategoriesApi
import { apiClient } from "./axios.client";
import { Category } from "@/domain/models/Category";

export const getCategoriesApi = async (params?: { scope?: string; page?: number; limit?: number }): Promise<Category[]> => {
  const res = await apiClient.get("/api/v1/categories", { params });
  // Support paginated { items: [...] } (new API), { data: [...] } (old convention), and non-paginated [...]
  const d = res.data;
  if (Array.isArray(d)) return d;
  if (d && Array.isArray(d.items)) return d.items;
  if (d && Array.isArray(d.data)) return d.data;
  return [];
};
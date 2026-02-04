import { Category } from "@/domain/models/Category";
import { apiClient } from "./axios.client";

export const getCategoriesApi = async (params?: { scope?: string; page?: number; limit?: number }): Promise<Category[]> => {
  const res = await apiClient.get("/api/v1/categories", { params });
  return res.data.data;
};
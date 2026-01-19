import { Category } from "@/domain/models/Category";
import { apiClient } from "./axios.client";

export const getCategoriesApi = async (): Promise<Category[]> => {
  const res = await apiClient.get("/api/v1/categories");
  return res.data.data;
};
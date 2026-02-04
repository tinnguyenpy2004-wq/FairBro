// category.api.ts hoặc nơi định nghĩa getCategoriesApi
import { apiClient } from "./axios.client";
import { Category, CategoryListResponse } from "@/domain/models/Category"; // import cả 2

export const getCategoriesApi = async (params: { scope?: string; page?: number; limit?: number }): Promise<CategoryListResponse> => {
  const response = await apiClient.get("/api/v1/categories", {
    params: {
      scope: params.scope || "TRANS",
      page: params.page || 1,
      limit: params.limit || 100,
    },
  });
  return response.data; // TypeScript giờ biết đây là CategoryListResponse
};
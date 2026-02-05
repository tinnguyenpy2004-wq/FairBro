// Category.ts hoặc tạo file CategoryApi.ts
export interface Category {
  id: string;
  name: string;
  scope: 'TRANS' | 'GROUP';
  icon: string;
  is_custom: boolean;
}

export interface CategoryListResponse {
  items: Category[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
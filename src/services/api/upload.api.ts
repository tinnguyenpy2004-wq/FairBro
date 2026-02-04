import { apiClient } from "./axios.client";

/* ================= TYPES ================= */

export interface AttachmentItem {
  id: string;
  file_url: string;
  file_type: string;
  file_size: number;
  status: string;
  uploaded_at: string;
  uploaded_by: {
    id: string;
    full_name: string;
    avatar_url: string | null;
  };
  transaction_id: string | null;
}

export interface AttachmentsResponse {
  data: AttachmentItem[];
  pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
    limit: number;
  };
}

/* ================= API ================= */

export const getGroupAttachmentsApi = async (
  groupId: string,
  page = 1,
  limit = 20,
): Promise<AttachmentsResponse> => {
  const res = await apiClient.get(`/api/v1/upload/${groupId}`, {
    params: { page, limit },
  });

  return res.data;
};

import { apiClient } from "./axios.client";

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

export const getGroupAttachmentsApi = async (
  groupId: string,
  page = 1,
  limit = 20
): Promise<AttachmentsResponse> => {
  const res = await apiClient.get(`/api/v1/upload/${groupId}`, {
    params: { page, limit },
  });
  return res.data;
};

export const uploadTransactionAttachmentsApi = async (
  groupId: string,
  transactionId: string,
  files: { uri: string; name: string; type: string }[]
): Promise<any> => {
  if (!files.length) return;

  const formData = new FormData();
  files.forEach((file) => {
    formData.append("files", {
      uri: file.uri,
      name: file.name || "upload.jpg",
      type: file.type || "image/jpeg",
    } as any);
  });

  // Assumes backend endpoint is POST /api/v1/upload/{groupId}/{transactionId} or similar
  // Adjust endpoint based on backend capability.
  // If backend supports generic upload linked to transaction:
  const res = await apiClient.post(`/api/v1/upload/${groupId}/${transactionId}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};

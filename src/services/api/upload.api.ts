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

// ...
import { API_BASE_URL } from "@/config/env";
import { TokenManager } from "@/services/api/token.manager";

export const uploadTransactionAttachmentsApi = async (
  groupId: string,
  transactionId: string,
  files: { uri: string; name: string; type: string }[]
): Promise<any[]> => {
  if (!files.length) return [];

  console.log("📤 UPLOADING FILES (FETCH):", files.length);

  const token = TokenManager.getToken();

  // Map each file to a separate upload request
  const uploadPromises = files.map(async (file) => {
    const formData = new FormData();
    
    // 1. File (Singular 'file' as per Swagger)
    const filePayload = {
      uri: file.uri,
      name: file.name || `photo_${Date.now()}.jpg`,
      type: file.type || "image/jpeg",
    };
    formData.append("file", filePayload as any);

    // 2. Metadata Fields (Snake case as per Swagger)
    formData.append("group_id", groupId);
    formData.append("transaction_id", transactionId);

    // 3. Use FETCH instead of Axios to avoid Interceptor/Header issues on Android
    const response = await fetch(`${API_BASE_URL}/api/v1/upload`, {
      method: "POST",
      body: formData,
      headers: {
        Authorization: `Bearer ${token}`,
        // 🚨 IMPORTANT: Do NOT set Content-Type for FormData in fetch
        // React Native will automatically set it to multipart/form-data with boundary
      },
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error("UPLOAD FETCH ERROR:", response.status, errorText);
        throw new Error(`Upload failed: ${response.status}`);
    }

    return response.json();
  });

  try {
    const responses = await Promise.all(uploadPromises);
    return responses;
  } catch (err) {
    console.error("UPLOAD ERROR", err);
    throw err;
  }
};

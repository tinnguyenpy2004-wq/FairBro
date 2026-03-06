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

import { Platform } from "react-native";

import { TokenManager } from "@/services/api/token.manager";
import { API_BASE_URL } from "@/config/env";

export const uploadTransactionAttachmentsApi = async (
  groupId: string,
  transactionId: string,
  files: any[],
) => {
  const results = [];
  const token = await TokenManager.getToken();

  // Upload sequentially to avoid network congestion/issues on Android
  for (const file of files) {
    const formData = new FormData();
    
    let uri = file.uri;
    if (Platform.OS === "android" && !uri.startsWith("file://")) {
        uri = `file://${uri}`;
    }

    const fileType = file.type || "image/jpeg";
    const fileName = file.name || `upload_${Date.now()}.jpg`;

    formData.append("file", {
      uri: uri,
      name: fileName,
      type: fileType,
    } as any);
    
    formData.append("group_id", groupId);
    formData.append("transaction_id", transactionId);

    console.log("Using FETCH to upload:", fileName, uri);

    try {
        const response = await fetch(`${API_BASE_URL}/api/v1/upload`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Authorization': token ? `Bearer ${token}` : '',
                // 'Content-Type': 'multipart/form-data', // Fetch automatically sets this with boundary
            },
            body: formData,
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Upload failed: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        results.push(data);
    } catch (error) {
        console.error("Upload error (FETCH) for file:", fileName, error);
        throw error;
    }
  }

  return results;
};

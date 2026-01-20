import { apiClient } from "./axios.client";
import { Attachment } from "@/domain/models/attachment.model";

export interface UploadPayload {
  fileUri: string;
  groupId: string;
  transactionId?: string | null;
}

export async function uploadAttachment(
  payload: UploadPayload,
): Promise<Attachment> {
  const formData = new FormData();

  formData.append("file", {
    uri: payload.fileUri,
    name: "upload.jpg",
    type: "image/jpeg",
  } as any);

  formData.append("group_id", payload.groupId);

  // Case:
  // - undefined → không gửi
  // - null → upload bill (pending)
  // - uuid → upload payment proof (linked)
  if (payload.transactionId !== undefined) {
    formData.append("transaction_id", payload.transactionId ?? "");
  }

  const res = await apiClient.post("/api/v1/upload", formData);

  return res.data;
}

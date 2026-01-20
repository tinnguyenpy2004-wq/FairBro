import { TransactionPayload, TransactionResponse } from "@/domain/models/Expense";
import { apiClient } from "./axios.client";
import { Attachment } from "@/domain/models/attachment.model";

export const createTransactionApi = async (
  groupId: string,
  payload: TransactionPayload
): Promise<TransactionResponse> => {
  const res = await apiClient.post(
    `/api/v1/groups/${groupId}/transactions`,
    payload
  );
  return res.data;
};


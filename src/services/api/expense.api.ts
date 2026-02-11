/* ================= API ================= */

import { ApiTransaction, Transaction, TransactionPayload, TransactionResponse, GetTransactionsResponse } from "@/domain/models/Expense";
import { apiClient } from "./axios.client";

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

export const updateTransactionApi = async (
  transactionId: string,
  payload: Partial<TransactionPayload>
): Promise<TransactionResponse> => {
  const res = await apiClient.patch(
    `/api/v1/transactions/${transactionId}`,
    payload
  );
  return res.data;
};

export const deleteTransactionApi = async (transactionId: string): Promise<void> => {
  await apiClient.delete(`/api/v1/transactions/${transactionId}`);
};


// 🔥 ADAPTER
const mapApiTransaction = (t: ApiTransaction): Transaction => ({
  id: t.id,
  title: t.title,
  amount: Number(t.amount),
  currency: t.currency,
  transaction_date: t.transaction_date,
  payer_id: t.payer_id,
  payer_name: t.payer_name,
  category_name: t.category_name,
  category_icon: t.category_icon,
  type: t.type,
  your_share: t.your_share ? Number(t.your_share) : undefined,
});
/* ================= API ================= */

export const getTransactionsApi = async (
  groupId: string,
  page = 1,
  limit = 20
): Promise<Transaction[]> => {
  const res = await apiClient.get<GetTransactionsResponse>(`/api/v1/groups/${groupId}/transactions`, {
    params: { page, limit },
  });

  const items = res.data?.items || res.data?.transactions || []; 
  // Safety check for different response structures + mapping
  return Array.isArray(items) ? items.map(mapApiTransaction) : [];
};


export const getTransactionDetailApi = async (transactionId: string) => {
  const res = await apiClient.get(`/api/v1/transactions/${transactionId}`);
  return res.data; // Returns what user provided roughly
};
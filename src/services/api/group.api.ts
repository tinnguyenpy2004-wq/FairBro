import { apiClient } from "./axios.client";
import { CreateGroupPayload, CreateGroupResponse, Group, GroupInfo, GroupMember, Transaction } from "@/domain/models/Group";

export interface ApiGroupMember {
  user_id: string;
  full_name: string;
  avatar_url?: string | null;
  role: 'owner' | 'member';
  joined_at: string;
}
export const mapGroupMember = (api: ApiGroupMember): GroupMember => ({
  user: {
    id: api.user_id,
    name: api.full_name,
    avatar_url: api.avatar_url,
  },
  role: api.role,
  joined_at: api.joined_at,
});
export const getGroups = async () => {
  const res = await apiClient.get("/api/v1/groups");
  return res.data;
};


export const createGroupApi = async (
  payload: CreateGroupPayload
): Promise<CreateGroupResponse> => {
  const res = await apiClient.post("/api/v1/groups", payload);
  return res.data;
};

export const getGroupsApi = async (): Promise<Group[]> => {
  const res = await apiClient.get('/api/v1/groups');
  return res.data;
};

export { Group, GroupMember, GroupInfo };
export interface GroupDetailResponse {
  group: GroupInfo;
  members: GroupMember[];
}

export const getGroupDetailApi = async (
  groupId: string
  ): Promise<GroupDetailResponse> => {
    const res = await apiClient.get(`/api/v1/groups/${groupId}`);

    return {
      group: res.data.group,
      members: res.data.members.map(mapGroupMember), // ✅ FIX
    };
  };



/* ================= TYPES ================= */

export type TransactionSplit = {
  user_id: string;
  share_amount: number;
};

export type TransactionAttachment = {
  file_url: string;
  file_type: string;
  file_size: number;
};

export type TransactionPayload = {
  title: string;
  amount: number;
  currency: string;
  payer_id: string;
  transaction_date: string; // ISO string
  split_type: "equal" | "exact" | "percentage";
  splits: TransactionSplit[];

  // optional
  category_id?: string;
  attachments?: TransactionAttachment[];
};

/* ================= RESPONSE ================= */

export type TransactionResponse = {
  id: string;
  title: string;
  amount: string; // backend trả decimal string
  type: "expense" | "settlement";
  payer_id: string;
  created_at: string;
};

/* ================= API ================= */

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
// 👇 Transaction raw từ backend
// group.api.ts
export interface ApiTransaction {
  id: string;
  title: string;
  amount: string; 
  currency: string;
  transaction_date: string;
  payer_name: string;
  category_name: string;
  category_icon: string;
  type: "expense" | "settlement";
  your_share?: string;
}
// 🔥 ADAPTER
const mapApiTransaction = (t: ApiTransaction): Transaction => ({
  id: t.id,
  title: t.title,
  amount: Number(t.amount),
  currency: t.currency,
  transaction_date: t.transaction_date,
  payer_name: t.payer_name,
  category_name: t.category_name,
  category_icon: t.category_icon,
  type: t.type,
  your_share: t.your_share ? Number(t.your_share) : undefined,
});



export interface TransactionPagination {
  current_page: number;
  total_pages: number;
  total_items: number;
}

export interface GetTransactionsResponse {
  transactions: ApiTransaction[];
  pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
  };
}


/* ================= API ================= */

export const getTransactionsApi = async (
  groupId: string,
  page = 1,
  limit = 20
) => {
  const res = await apiClient.get(`/api/v1/groups/${groupId}/transactions`, {
    params: { page, limit },
  });

  return {
    ...res.data,
    transactions: res.data.transactions.map(mapApiTransaction),
  };
};

export const regenerateInviteApi = async (groupId: string) => {
  const res = await apiClient.post(`/api/v1/group/${groupId}/invitations`);
  return res.data as { invite_link: string };
};


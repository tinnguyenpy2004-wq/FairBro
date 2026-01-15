import axios from 'axios';


export type TabType = 'expense' | 'balance' | 'setting';

export interface GroupInfo {
  id: string;
  name: string;
  invite_code: string;
  currency: string;
  budget: number;
  owner_id: string;
}

export interface GroupMember {
  user_id: string;
  full_name: string;
  avatar_url: string;
  role: 'owner' | 'member';
  joined_at: string;
}

export interface GroupDetailResponse {
  group: GroupInfo;
  members: GroupMember[];
}

export const getGroupDetailApi = async (id: string): Promise<GroupDetailResponse> => {
  // Thay bằng URL API thật của bạn
  const response = await axios.get(`/api/v1/groups/${id}`);
  return response.data;
};

// Thêm hàm update vào file api của bạn
export const updateGroupApi = async (id: string, data: { name?: string; status?: 'active' | 'closed' }) => {
  const response = await axios.patch(`/api/v1/groups/${id}`, data);
  return response.data;
};

export interface TransactionPayload {
  title: string;
  amount: number;
  currency: string;
  payer_id: string;
  category_id?: string;
  transaction_date: string;
  split_type: 'equal' | 'exact' | 'percentage';
  splits: { user_id: string; share_amount: number }[];
}

export const createTransactionApi = async (groupId: string, data: TransactionPayload) => {
  const response = await axios.post(`/api/v1/groups/${groupId}/transactions`, data);
  return response.data;
};

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  currency: string;
  transaction_date: string;
  payer_name: string;
  category_name: string;
  category_icon: string;
  type: 'expense' | 'settlement';
  your_share?: number;
}

export const getTransactionsApi = async (groupId: string, page = 1) => {
  const response = await axios.get(`/api/v1/groups/${groupId}/transactions`, {
    params: { page, limit: 20, sort_by: 'date_desc' }
  });
  return response.data;
};
export const getTransactionDetailApi = async (transactionId: string) => {
  const response = await axios.get(`/api/v1/transactions/${transactionId}`);
  return response.data;
};
export interface CreateGroupPayload {
  name: string;
  description: string;
  group_type: 'trip' | 'home' | 'couple' | 'other';
  currency: string;
  budget: number;
}

export const createGroupApi = async (payload: CreateGroupPayload) => {
  const response = await axios.post('/api/v1/groups', payload);
  return response.data;
};

export interface Group {
  id: string;
  name: string;
  group_type: 'trip' | 'home' | 'other';
  role: 'owner' | 'member';
  member_count: number;
  your_balance: number;
  currency: 'VND';
}

export const getGroups = async (token: string): Promise<Group[]> => {
  const res = await axios.get(`/api/v1/groups`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};
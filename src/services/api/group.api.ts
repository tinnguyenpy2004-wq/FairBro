import { CreateGroupPayload, Group, GroupInfo, GroupMember, TransactionPayload } from '@/viewmodels/useGroupDetail';
import axios from 'axios';


export type TabType = 'expense' | 'balance' | 'setting';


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



export const createTransactionApi = async (groupId: string, data: TransactionPayload) => {
  const response = await axios.post(`/api/v1/groups/${groupId}/transactions`, data);
  return response.data;
};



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


export const createGroupApi = async (payload: CreateGroupPayload) => {
  const response = await axios.post('/api/v1/groups', payload);
  return response.data;
};


export const getGroups = async (token: string): Promise<Group[]> => {
  const res = await axios.get(`/api/v1/groups`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};

export { Group, GroupInfo, GroupMember, TransactionPayload };

import { ApiTransaction, TransactionPayload } from "@/domain/models/Expense";
import { apiClient } from "./axios.client";
import {
  ApiGroupMember,
  CreateGroupPayload,
  CreateGroupResponse,
  Group,
  GroupDetailResponse,
  GroupInfo,
  GroupMember,
  InviteLinkResponse,
  JoinGroupResponse,
  UpdateGroupPayload,
} from "@/domain/models/Group";

// ... existing imports

export interface DebtItem {
  from_user_id: string;
  from_user_name: string;
  to_user_id: string;
  to_user_name: string;
  amount: string; // "1010000.0000"
  currency: string;
}

export interface GroupBalanceSummary {
  group_id: string;
  currency: string;
  total_owed: string; // API returns string "1010000.0000"
  total_credit: string; // API returns string "0"
  net_balance: string; // API returns string
  last_calculated_at: string;
}

export interface GroupDebtsResponse {
  debts: DebtItem[];
}

export type TabType = "expense" | "balance" | "setting" | "photos";

// ... existing code ...

// ================= BALANCE API =================

export const getMyGroupBalanceApi = async (
  groupId: string,
): Promise<GroupBalanceSummary> => {
  const res = await apiClient.get(`/api/v1/groups/${groupId}/my-balance`);
  return res.data;
};

export const getGroupDebtsApi = async (
  groupId: string,
  page: number = 1,
  limit: number = 100
): Promise<GroupDebtsResponse> => {
  const res = await apiClient.get(`/api/v1/groups/${groupId}/debts`, {
    params: { page, limit }
  });

  // Handle both old array/object format and new paginated items
  const data = res.data;
  if (Array.isArray(data)) return { debts: data };
  if (data && Array.isArray(data.items)) return { debts: data.items };
  if (data && Array.isArray(data.debts)) return { debts: data.debts };

  return { debts: [] };
};

export const getGroups = async (): Promise<Group[]> => {
  const res = await apiClient.get("/api/v1/groups", {
    params: { limit: 100 },
  });

  // API mới: { items, total, ... }
  const items = Array.isArray(res.data?.items)
    ? res.data.items
    : [];

  return items;
};

export const mapGroupMember = (api: ApiGroupMember): GroupMember => {
  return {
    user: {
      id: api.user_id,
      name: api.full_name?.trim() || "Không rõ",
      avatar_url: api.avatar_url ?? null,
    },
    role: api.role,
    joined_at: api.joined_at,
    is_guest: api.is_guest ?? false,
    can_delete: api.can_delete,
    is_active: api.is_active ?? true,
  };
};

export const getGroupMembersApi = async (
  groupId: string,
  page = 1,
  limit = 100
): Promise<GroupMember[]> => {
  const res = await apiClient.get(`/api/v1/groups/${groupId}/members`, {
    params: { page, limit },
  });

  const items = Array.isArray(res.data?.items) ? res.data.items : [];

  return items.map(mapGroupMember);
};

export const createGroupApi = async (
  payload: CreateGroupPayload,
): Promise<CreateGroupResponse> => {
  const res = await apiClient.post("/api/v1/groups", payload);
  return res.data;
};

export interface GetGroupsResponse {
  items: Group[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export const getGroupsApi = async (
  page: number = 1,
  limit: number = 100,
): Promise<GetGroupsResponse> => {
  const res = await apiClient.get("/api/v1/groups", {
    params: { page, limit },
  });
  return res.data;
};

export { Group, GroupMember, GroupInfo, ApiTransaction, GroupDetailResponse };

export const getGroupDetailApi = async (
  groupId: string
): Promise<GroupDetailResponse> => {
  if (!groupId?.trim()) {
    throw new Error("groupId không hợp lệ");
  }

  const res = await apiClient.get(`/api/v1/groups/${groupId}`);

  // Xử lý an toàn để tránh crash khi hiển thị
  const groupData = res.data.group || {};

  // Support both old array and new paginated schema
  const rawMembers = res.data.members;
  const membersData = Array.isArray(rawMembers)
    ? rawMembers
    : Array.isArray(rawMembers?.items)
      ? rawMembers.items
      : [];

  return {
    group: {
      ...groupData,
      // Fallback các field quan trọng để hiển thị
      name: groupData.name || "Nhóm không tên",
      currency: groupData.currency || "VND",
      group_type: groupData.group_type || "other",
      status: groupData.status || "active",
      invite_code: groupData.invite_code ?? null,
    },
    members: membersData.map(mapGroupMember),
  };
};

export const updateGroupApi = async (
  groupId: string,
  payload: UpdateGroupPayload,
) => {
  const res = await apiClient.patch(`/api/v1/groups/${groupId}`, payload);
  return res.data;
};

export const regenerateInviteApi = async (groupId: string) => {
  const res = await apiClient.post(`/api/v1/groups/${groupId}/invitations`);
  return res.data as { invite_link: string };
};

export const joinGroupByCodeApi = async (
  inviteCode: string,
): Promise<JoinGroupResponse> => {
  const res = await apiClient.get(`/api/v1/groups/join/${inviteCode}`);
  return res.data;
};

export const createGroupInviteApi = async (
  groupId: string,
): Promise<InviteLinkResponse> => {
  const res = await apiClient.post(`/api/v1/groups/${groupId}/invitations`);
  return res.data as { invite_link: string };
};

export const deleteGroupApi = async (groupId: string) => {
  const res = await apiClient.delete(`/api/v1/groups/${groupId}`);
  return res.data as { message: string };
};

export const leaveGroupApi = async (groupId: string) => {
  const res = await apiClient.delete(`/api/v1/groups/${groupId}/leave`);
  return res.data;
};

export const kickMemberApi = async (groupId: string, memberId: string) => {
  const res = await apiClient.delete(`/api/v1/groups/${groupId}/members/${memberId}`);
  return res.data;
};

// ... existing code ...
export const claimTempMemberApi = (
  groupId: string,
  tempUserId: string,
  fullName?: string,
) => {
  return apiClient.post(`api/v1//groups/${groupId}/claim-temp-member`, {
    temp_user_id: tempUserId,
    ...(fullName && { full_name: fullName }),
  });
};

export const deleteTempMemberApi = async (groupId: string, memberId: string) => {
  const res = await apiClient.delete(`/api/v1/groups/${groupId}/temp-members/${memberId}`);
  return res.data;
};

export const updateTempMemberApi = async (
  groupId: string,
  memberId: string,
  fullName: string,
) => {
  const res = await apiClient.put(
    `/api/v1/groups/${groupId}/temp-members/${memberId}`,
    {
      full_name: fullName,
    },
  );
  return res.data;
};

export const addTempMemberApi = async (groupId: string, fullName: string) => {
  const { data } = await apiClient.post(
    `/api/v1/groups/${groupId}/temp-members`,
    {
      full_name: fullName,
    },
  );
  return data;
};

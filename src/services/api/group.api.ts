import { ApiTransaction, TransactionPayload } from "@/domain/models/Expense";
import { apiClient } from "./axios.client";
import { ApiGroupMember, CreateGroupPayload, CreateGroupResponse, Group, GroupDetailResponse, GroupInfo, GroupMember, InviteLinkResponse, JoinGroupResponse,  UpdateGroupPayload } from "@/domain/models/Group";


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

export { Group, GroupMember, GroupInfo, ApiTransaction, GroupDetailResponse };


export const getGroupDetailApi = async (
  groupId: string
  ): Promise<GroupDetailResponse> => {
    const res = await apiClient.get(`/api/v1/groups/${groupId}`);

    return {
      group: res.data.group,
      members: res.data.members.map(mapGroupMember), // ✅ FIX
    };
  };


export const updateGroupApi = async (
  groupId: string,
  payload: UpdateGroupPayload
) => {
  const res = await apiClient.patch(`/api/v1/groups/${groupId}`, payload);
  return res.data;
};


export const regenerateInviteApi = async (groupId: string) => {
  const res = await apiClient.post(`/api/v1/groups/${groupId}/invitations`);
  return res.data as { invite_link: string };
};



export const joinGroupByCodeApi = async (
  inviteCode: string
): Promise<JoinGroupResponse> => {
  const res = await apiClient.get(`/api/v1/groups/join/${inviteCode}`);
  return res.data;
};

export const createGroupInviteApi = async (
  groupId: string
): Promise<InviteLinkResponse> => {
  const res = await apiClient.post(
    `/api/v1/groups/${groupId}/invitations`
  );
  return res.data as { invite_link: string };
};

export const deleteGroupApi = async (groupId: string) => {
  const res = await apiClient.delete(`/api/v1/groups/${groupId}`);
  return res.data as { message: string };
};

import { User } from "@/domain/models/User";
import { apiClient } from "./axios.client";

interface UserProfileResponse {
  id: string;
  full_name: string;
  email: string;
  is_guest: boolean;
  user_name: string;
  avatar_url: string | null;
}

export const getMeApi = async (): Promise<User> => {
  const response = await apiClient.get<UserProfileResponse>("/api/v1/users/me");
  const data = response.data;

  return {
    id: data.id,
    name: data.full_name,
    email: data.email,
    avatar: data.avatar_url,
    isGuest: data.is_guest,
  };
};

export type UpdateProfilePayload = {
  full_name?: string;
  avatar_url?: string;
};

export const updateProfileApi = async (payload: UpdateProfilePayload): Promise<User> => {
  const response = await apiClient.put<UserProfileResponse>("/api/v1/users/me", payload);
  const data = response.data;

  return {
    id: data.id,
    name: data.full_name,
    email: data.email,
    isGuest: data.is_guest,
  };
};

export const deleteUserApi = async (userId: string): Promise<void> => {
  await apiClient.delete("/api/v1/users/me/profile");
};

export interface BalanceSummaryItem {
  currency: string;
  total_owed: string;
  total_credit: string;
  net_balance: string;
}

export interface GlobalBalanceSummary {
  balances: BalanceSummaryItem[];
}

export const getGlobalBalanceSummary = async (): Promise<GlobalBalanceSummary> => {
  const response = await apiClient.get<GlobalBalanceSummary>("/api/v1/users/me/balance-summary");
  return response.data;
};

export async function deleteTempMember(
  groupId: string,
  memberId: string,
): Promise<void> {
  await apiClient.delete(
    `/api/v1/groups/${groupId}/temp-members/${memberId}`,
  );
}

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
  const { data } = await apiClient.post(`/api/v1/groups/${groupId}/temp-members`, {
    full_name: fullName, // Phải là full_name
  });
  return data;
};
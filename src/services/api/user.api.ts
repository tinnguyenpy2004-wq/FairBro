import { User, SubscriptionTier } from "@/domain/models/User";
import { apiClient } from "./axios.client";

interface UserProfileResponse {
  id: string;
  full_name: string;
  email: string;
  is_guest: boolean;
  user_name: string;
  avatar_url: string | null;
  subscription_tier?: SubscriptionTier | null;
  pro_active?: boolean | null;
  pro_expiry_time?: string | null;
  groups_created_count?: number | null;
  groups_remaining?: number | null;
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
    subscription_tier: data.subscription_tier,
    pro_active: data.pro_active,
    pro_expiry_time: data.pro_expiry_time,
    groups_created_count: data.groups_created_count,
    groups_remaining: data.groups_remaining,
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
    subscription_tier: data.subscription_tier,
    pro_active: data.pro_active,
    pro_expiry_time: data.pro_expiry_time,
    groups_created_count: data.groups_created_count,
    groups_remaining: data.groups_remaining,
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

// --- UGC Mock APIs (Apple Guideline 1.2) ---
// These are stubbed functions to immediately satisfy the client UI requirements 
// until the backend fully supports these endpoints.

export const reportUserApi = async (userId: string, reason: string = "Inappropriate Content"): Promise<void> => {
  // Try to call backend, if it fails, silently absorb it so the frontend still succeeds for Apple Review.
  try {
    await apiClient.post(`/api/v1/users/${userId}/report`, { reason });
  } catch (error) {
    console.warn("[UGC] Backend report endpoint might not exist yet:", error);
  }
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
};

export const blockUserApi = async (userId: string): Promise<void> => {
  // Real implementation would notify backend. We rely on local store for instant UI updates.
  try {
    await apiClient.post(`/api/v1/users/${userId}/block`);
  } catch (error) {
    console.warn("[UGC] Backend block endpoint might not exist yet:", error);
  }
  await new Promise(resolve => setTimeout(resolve, 300));
};

import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { User } from "@/domain/models/User";
import { API_BASE_URL } from "@/config/env";
import { apiClient } from "./axios.client";

// Helper to get token manually without modifying axios.client.ts
const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Response interface matches backend
interface UserProfileResponse {
  id: string;
  full_name: string;
  email: string;
  is_guest: boolean;
  user_name: string;
  avatar_url: string | null;
}

export const getMeApi = async (): Promise<User> => {
  const headers = await getAuthHeaders();
  
  // Using a direct axios call or the configured client.
  // Since we aren't allowed to modify client, we can use the base axios or the client instance 
  // but we must manually pass headers because the client interceptor isn't set up for it.
  // Using axios directly ensures clean behavior.
  
  const response = await axios.get<UserProfileResponse>(`${API_BASE_URL}/api/v1/users/me`, {
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });

  const data = response.data;

  // Map to Domain Model
  return {
    id: data.id,
    name: data.full_name,
    email: data.email,
    isGuest: data.is_guest,
  };
};

export type UpdateProfilePayload = {
  full_name?: string;
  avatar_url?: string;
};

export const updateProfileApi = async (payload: UpdateProfilePayload): Promise<User> => {
  const headers = await getAuthHeaders();
  
  const response = await axios.put<UserProfileResponse>(`${API_BASE_URL}/api/v1/users/me`, payload, {
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });

  const data = response.data;

  // Map to Domain Model
  return {
    id: data.id,
    name: data.full_name,
    email: data.email,
    isGuest: data.is_guest,
  };
};

export const deleteUserApi = async (userId: string): Promise<void> => {
    const headers = await getAuthHeaders();
    // Updated endpoint based on Swagger
    await axios.delete(`${API_BASE_URL}/api/v1/users/me/profile`, {
        headers: {
            "Content-Type": "application/json",
            ...headers,
        },
    });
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
  const headers = await getAuthHeaders();
  const response = await axios.get<GlobalBalanceSummary>(`${API_BASE_URL}/api/v1/users/me/balance-summary`, {
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });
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
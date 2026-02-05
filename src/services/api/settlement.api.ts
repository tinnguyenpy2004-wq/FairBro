import { apiClient } from "./axios.client";
import { CreateSettlementPayload, Settlement, ConfirmSettlementPayload, GetSettlementsParams, GetSettlementsResponse } from "@/domain/models/Settlement";

export const getMySettlementsApi = async (params: GetSettlementsParams): Promise<GetSettlementsResponse> => {
    const res = await apiClient.get('/api/v1/settlements/me', { params });
    return res.data;
};

export const createSettlementApi = async (groupId: string, payload: CreateSettlementPayload): Promise<Settlement> => {
  const res = await apiClient.post(`/api/v1/groups/${groupId}/settlements`, payload);
  return res.data;
};

export const confirmSettlementApi = async (settlementId: string, payload: ConfirmSettlementPayload): Promise<Settlement> => {
  const res = await apiClient.patch(`/api/v1/settlements/${settlementId}/confirm`, payload);
  return res.data;
};

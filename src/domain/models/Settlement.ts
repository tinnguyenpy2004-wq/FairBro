export interface CreateSettlementPayload {
  to_user_id: string;
  amount: number;
  currency: string;
  method: 'cash' | 'banking' | 'wallet' | 'other';
  note?: string;
}

export interface Settlement {
  id: string;
  group_id: string;
  from_user_id: string;
  to_user_id: string;
  amount: number; // API returns string number or number
  currency: string;
  method: string;
  note?: string;
  status: 'pending' | 'completed' | 'rejected' | 'cancelled';
  confirmed_by_from: boolean;
  confirmed_by_to: boolean;
  date: string;
  created_at: string;
}

export interface ConfirmSettlementPayload {
  action: 'confirm' | 'deny';
}

export interface GetSettlementsParams {
  status?: string;
  group_id?: string;
  page?: number;
  limit?: number;
}

export interface GetSettlementsResponse {
  items: Settlement[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

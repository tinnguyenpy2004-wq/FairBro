export interface GroupInfo {
  id: string;
  name: string;
  invite_code: string;
  currency: string;
  budget: number;
  owner_id: string;
}

export interface GroupMember {
  user: {
    id: string;
    name: string;
    avatar_url?: string | null;
  };
  role: 'owner' | 'member';
  joined_at: string;
}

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
  is_payer?: boolean;
}
export type GroupType = 'trip' | 'home' | 'couple' | 'other';

export interface CreateGroupPayload {
  name: string;
  description: string;
  group_type: GroupType;
  currency: string;
  budget: number;
}


export interface Group {
  id: string;
  name: string;
  group_type: GroupType;
  role: 'owner' | 'member';
  member_count: number;
  your_balance: number;
  currency: 'VND';
}
export interface CreateGroupResponse {
  id: string;
  name: string;
  description?: string;
  group_type: GroupType;
  currency: string;
  status: 'active' | 'archived';
  owner_id: string;
  invite_code: string | null;
  created_at: string;
}

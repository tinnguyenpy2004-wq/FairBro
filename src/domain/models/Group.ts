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
export interface UpdateGroupPayload {
  name?: string;
  status?: 'active' | 'closed';
}



export interface GroupDetailResponse {
  group: GroupInfo;
  members: GroupMember[];
}

export interface ApiGroupMember {
  user_id: string;
  full_name: string;
  avatar_url?: string | null;
  role: 'owner' | 'member';
  joined_at: string;
}

export interface JoinGroupResponse {
  group_id: string;
  name: string;
  role: 'owner' | 'admin' | 'member';
}

export interface InviteLinkResponse {
  invite_link: string;
}
  
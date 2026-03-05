// ================== ENUM / TYPE ==================

import { TempMember } from "./User";

export type GroupType = 'trip' | 'home' | 'couple' | 'other';

export type GroupRole = 'owner' | 'admin' | 'member';

// ================== CREATE GROUP ==================

export interface CreateGroupPayload {
  name: string;
  description: string;
  category_id?: string;
  custom_group_type?: string;
  currency: string;
  temp_members: string[];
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

// ================== GROUP LIST ==================

export interface Group {
  id: string;
  name: string;
  group_type: GroupType;
  display_group_type?: string;
  role: GroupRole;
  member_count: number;
  your_balance: number;
  currency: string;
}

// ================== GROUP DETAIL ==================

export interface GroupInfo {
  id: string;
  name: string;
  description?: string;
  group_type: GroupType;
  display_group_type?: string;
  currency: string;
  status: 'active' | 'archived';
  owner_id: string;
  invite_code: string | null;
  created_at: string;
}

export interface GroupMember {
  user: {
    id: string;
    name: string;
    avatar_url?: string | null;
  };
  role: GroupRole;
  joined_at: string;
  is_guest: boolean;
  can_delete: boolean;
  is_active: boolean;
}

export interface GroupDetailResponse {
  group: GroupInfo;
  members: GroupMember[];
}

// ================== API RAW MEMBER ==================

export interface ApiGroupMember {
  user_id: string;
  full_name: string;
  avatar_url?: string | null;
  role: GroupRole;
  is_guest: boolean;
  can_delete: boolean;
  joined_at: string;
  is_active: boolean;
}


// ================== JOIN / INVITE ==================

export interface JoinGroupResponse {
  group_id: string;
  name: string;
  role: GroupRole;
  is_guest: boolean;
  temp_members?: TempMember[];
}

export interface InviteLinkResponse {
  invite_link: string;
}

// ================== UPDATE GROUP ==================

export interface UpdateGroupPayload {
  name?: string;
  status?: 'active' | 'closed';
  category_id?: string;
  custom_group_type?: string;
}

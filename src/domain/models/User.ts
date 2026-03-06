export type SubscriptionTier = "guest" | "standard" | "pro";

export type User = {
  id: string;
  name: string;
  email?: string;
  avatar?: string | null;
  isGuest?: boolean;
  
  // Subscription Fields
  subscription_tier?: SubscriptionTier | null;
  pro_active?: boolean | null;
  pro_expiry_time?: string | null;
  groups_created_count?: number | null;
  groups_remaining?: number | null;
};

export type TempMember = {
  id: string;
  full_name: string;
  is_guest: true;
  can_delete: boolean;
};

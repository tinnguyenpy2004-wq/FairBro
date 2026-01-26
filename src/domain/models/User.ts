export type User = {
  id: string;
  name: string;
  email?: string;
  avatar?: string | null;
  isGuest?: boolean;
};

export type TempMember = {
  id: string;
  full_name: string;
  is_guest: true;
  can_delete: boolean;
};

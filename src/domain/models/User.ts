export type User = {
  id: string;
  name: string;
  email?: string;
  avatar?: string | null;
  isGuest?: boolean;
};

export type TempMember={
  group_id : string;
  mem_ib : string;
}
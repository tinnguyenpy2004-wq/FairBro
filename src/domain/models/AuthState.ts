import { User } from "@/domain/models/User";

export type AuthState = {
  user?: User;
  token?: string;
  isLoading: boolean;

  loginWithMagicToken: (token: string) => Promise<void>;
  loginAsGuest: () => Promise<void>;
  logout: () => void;
  restoreSession: () => Promise<void>;
};
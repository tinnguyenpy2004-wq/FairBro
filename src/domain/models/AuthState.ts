import { User } from "@/domain/models/User";

export type AuthState = {
  user?: User;
  token?: string;
  isLoading: boolean;

  login: (email: string, pass: string) => Promise<void>;
  loginWithMagicToken: (token: string) => Promise<void>;
  loginAsGuest: () => Promise<void>;
  logout: () => void;
  restoreSession: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  isAuthenticated: boolean;
  setAuth: (token: string, user: any) => void;
};
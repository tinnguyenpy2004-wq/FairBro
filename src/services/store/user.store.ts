import { create } from "zustand";
import { User } from "@/domain/models/User";
import { getMeApi, updateProfileApi, deleteUserApi } from "../api/user.api";

interface UserState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  
  fetchUserProfile: () => Promise<void>;
  updateProfile: (data: { full_name?: string; avatar_url?: string }) => Promise<void>;
  deleteAccount: () => Promise<void>;
  clearUser: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isLoading: false,
  error: null,

  fetchUserProfile: async () => {
    set({ isLoading: true, error: null });
    try {
      const user = await getMeApi();
      set({ user, isLoading: false });
    } catch (error) {
      set({ error: (error as any).message, isLoading: false });
    }
  },

  updateProfile: async (data) => {
    set({ isLoading: true, error: null });
    try {
        const updatedUser = await updateProfileApi(data);
        set({ user: updatedUser, isLoading: false });
    } catch (error) {
        set({ error: (error as any).message, isLoading: false });
        throw error;
    }
  },

  deleteAccount: async () => {
    const { user } = get();
    if (!user?.id) return;
    
    set({ isLoading: true, error: null });
    try {
        await deleteUserApi(user.id);
        set({ user: null, isLoading: false });
    } catch (error) {
        set({ error: (error as any).message, isLoading: false });
        throw error;
    }
  },

  clearUser: () => set({ user: null }),
}));

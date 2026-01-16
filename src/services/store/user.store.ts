import { create } from "zustand";
import { User } from "@/domain/models/User";
import { getMeApi, updateProfileApi } from "../api/user.api";

interface UserState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  
  fetchUserProfile: () => Promise<void>;
  updateProfile: (data: { full_name?: string; avatar_url?: string }) => Promise<void>;
  clearUser: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  isLoading: false,
  error: null,

  fetchUserProfile: async () => {
    set({ isLoading: true, error: null });
    try {
      const user = await getMeApi();
      set({ user, isLoading: false });
    } catch (error: any) {
      console.error("Fetch profile failed:", error);
      set({ 
        isLoading: false, 
        error: error?.message || "Could not fetch profile" 
      });
    }
  },

  updateProfile: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const updatedUser = await updateProfileApi(data);
      set({ user: updatedUser, isLoading: false });
    } catch (error: any) {
      console.error("Update profile failed:", error);
      set({ 
        isLoading: false, 
        error: error?.message || "Could not update profile" 
      });
      throw error; // Re-throw to let UI handle success/fail feedback if needed
    }
  },

  clearUser: () => set({ user: null, error: null }),
}));

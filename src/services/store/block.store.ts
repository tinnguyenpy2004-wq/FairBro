import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface BlockState {
  blockedUserIds: string[];
  blockUser: (userId: string) => void;
  unblockUser: (userId: string) => void;
  isBlocked: (userId: string) => boolean;
}

export const useBlockStore = create<BlockState>()(
  persist(
    (set, get) => ({
      blockedUserIds: [],
      blockUser: (userId: string) => {
        const currentBlocks = get().blockedUserIds;
        if (!currentBlocks.includes(userId)) {
          set({ blockedUserIds: [...currentBlocks, userId] });
        }
      },
      unblockUser: (userId: string) => {
        set({
          blockedUserIds: get().blockedUserIds.filter((id) => id !== userId),
        });
      },
      isBlocked: (userId: string) => {
        return get().blockedUserIds.includes(userId);
      },
    }),
    {
      name: "user-block-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

import { create } from 'zustand';
import { CreateGroupPayload, Group } from '@/domain/models/Group';
import { createGroupApi, getGroupsApi } from '@/services/api/group.api';

interface GroupStore {
  groups: Group[];
  createGroup: (payload: CreateGroupPayload) => Promise<void>;
  fetchGroups: () => Promise<void>;
  clearGroups: () => void;
}

export const useGroupStore = create<GroupStore>((set) => ({
  groups: [],

  fetchGroups: async () => {
    const data = await getGroupsApi();
    set({ groups: data.items });
  },

  createGroup: async (payload) => {
    await createGroupApi(payload);
    // refresh list after create
    const groups = await getGroupsApi();
    set({ groups: groups.items });
  },

  clearGroups: () => set({ groups: [] }),
}));

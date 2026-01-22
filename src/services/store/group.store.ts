
import { create } from 'zustand';
import { Group } from '../api/group.api';

type GroupState = {
  groups: Group[];
  setGroups: (groups: Group[]) => void;
};

export const useGroupStore = create<GroupState>((set) => ({
  groups: [],
  setGroups: (groups) => set({ groups }),
}));

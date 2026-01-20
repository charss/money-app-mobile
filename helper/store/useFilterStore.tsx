import { create } from "zustand";

interface SelectedAccount {
  id: string;
  name: string;
}

interface FilterState {
  selectedAccounts: SelectedAccount[];
  toggleAccount: (account: SelectedAccount) => void;
  clearFilters: () => void;
  getAccountIds: () => string[];
}

export const useFilterStore = create<FilterState>((set, get) => ({
  selectedAccounts: [],

  toggleAccount: (account) =>
    set((state) => {
      const isSelected = state.selectedAccounts.some(
        (a) => a.id === account.id,
      );
      return {
        selectedAccounts: isSelected
          ? state.selectedAccounts.filter((a) => a.id !== account.id)
          : [...state.selectedAccounts, account],
      };
    }),

  clearFilters: () => set({ selectedAccounts: [] }),
  getAccountIds: () => get().selectedAccounts.map((a) => a.id),
}));

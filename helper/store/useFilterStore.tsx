import { create } from "zustand";

interface FilterItem {
  id: string;
  name: string;
}

interface FilterState {
  selectedAccounts: FilterItem[];
  toggleAccount: (account: FilterItem) => void;

  selectedCategories: FilterItem[];
  toggleCategory: (category: FilterItem) => void;

  getAccountIds: () => string[];
  getCategoryIds: () => string[];

  getFilterCount: () => number;
  clearFilters: () => void;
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

  selectedCategories: [],
  toggleCategory: (category) =>
    set((state) => {
      const isSelected = state.selectedCategories.some(
        (a) => a.id === category.id,
      );
      return {
        selectedCategories: isSelected
          ? state.selectedCategories.filter((c) => c.id !== category.id)
          : [...state.selectedCategories, category],
      };
    }),

  getAccountIds: () => get().selectedAccounts.map((account) => account.id),
  getCategoryIds: () => get().selectedCategories.map((category) => category.id),

  getFilterCount: () =>
    get().selectedAccounts.length + get().selectedCategories.length,
  clearFilters: () => set({ selectedAccounts: [], selectedCategories: [] }),
}));

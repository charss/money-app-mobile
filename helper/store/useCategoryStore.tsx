import { create } from "zustand";
import { CategoryRow, CategoryTypes } from "@/types/CategoryTypes";

interface CategoryStore {
  category: CategoryRow;
  setCategory: (category: CategoryRow) => void;

  updateField: (
    field: keyof CategoryRow,
    value: string | number | boolean | null,
  ) => void;

  reset: () => void;
}

const initialCategory: CategoryRow = {
  id: "",
  name: "",
  type: CategoryTypes.EXPENSE,
  isArchive: false,
};

export const useCategoryStore = create<CategoryStore>((set) => ({
  category: initialCategory,
  setCategory: (category) => set({ category }),

  updateField: (field, value) =>
    set((state) => ({
      category: { ...state.category, [field]: value },
    })),

  reset: () => set({ category: initialCategory }),
}));

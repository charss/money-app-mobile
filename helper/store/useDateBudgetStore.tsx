import { create } from "zustand";

interface DateState {
  selectedPlanId: string | null;
  setSelectedPlanId: (id: string | null) => void;
  update: number;
  triggerUpdate: () => void;
}

export const useDateBudgetStore = create<DateState>()((set, get) => ({
  selectedPlanId: null, // If null, the hook will find the "Current/Active" plan
  setSelectedPlanId: (id) => set({ selectedPlanId: id }),
  update: 0,
  triggerUpdate: () => set({ update: get().update + 1 }),
}));
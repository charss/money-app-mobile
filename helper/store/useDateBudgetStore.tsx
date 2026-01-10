import { format } from "date-fns-tz";
import { create } from "zustand";

interface DateState {
  datePeriod: string;
  setDatePeriod: (newDatePeriod: string) => void;
  month: number;
  setMonth: (newMonth: number) => void;
  year: number;
  setYear: (newYear: number) => void;
  isPresent: boolean;
  setIsPresent: (newIsPresent: boolean) => void;
  update: number;
  triggerUpdate: () => void;
}

export const useDateBudgetStore = create<DateState>()((set, get) => ({
  month: new Date().getMonth() + 1,
  setMonth: (newMonth) => set({ month: newMonth }),
  year: new Date().getFullYear(),
  setYear: (newYear) => set({ year: newYear }),
  isPresent: true,
  datePeriod: format(new Date(), "LLLL yyy"),
  setDatePeriod: (newDatePeriod) => set({ datePeriod: newDatePeriod }),
  setIsPresent: (newIsPresent) => set({ isPresent: newIsPresent }),

  update: 0,
  triggerUpdate: () => set({ update: get().update + 1 }),
}));

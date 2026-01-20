import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { formatDateBar, formatDateRange } from "../dateUtil";

interface DateState {
  dateRange: string;
  setDateRange: (newDateRange: string) => void;
  datePeriod: string;
  setDatePeriod: (newDatePeriod: string) => void;
  startDate: string;
  setStartDate: (newStartDate: string) => void;
  endDate: string;
  setEndDate: (newEndDate: string) => void;
  isPresent: boolean;
  setIsPresent: (newIsPresent: boolean) => void;
  reset: () => void;
}

export const useDateStore = create<DateState>()(
  persist(
    (set, get) => ({
      dateRange: "today",
      setDateRange: (newDateRange) => set({ dateRange: newDateRange }),
      datePeriod: formatDateBar(new Date()),
      setDatePeriod: (newDatePeriod) => set({ datePeriod: newDatePeriod }),
      startDate: formatDateRange(new Date(), "start"),
      setStartDate: (newStartDate) => set({ startDate: newStartDate }),
      endDate: formatDateRange(new Date(), "end"),
      setEndDate: (newEndDate) => set({ endDate: newEndDate }),
      isPresent: true,
      setIsPresent: (newIsPresent) => set({ isPresent: newIsPresent }),
      reset: () => {
        const now = new Date();
        set({
          dateRange: "today",
          datePeriod: formatDateBar(now),
          startDate: formatDateRange(now, "start"),
          endDate: formatDateRange(now, "end"),
          isPresent: true,
        });
      },
    }),
    {
      name: "date-store",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

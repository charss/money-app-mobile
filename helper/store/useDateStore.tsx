import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { formatDateBar, formatDateRange } from "../dateUtil";

interface DefaultState {
  dateRange: string;
  datePeriod: string;
  startDate: string | null;
  endDate: string | null;
}

interface DateState {
  dateRange: string;
  setDateRange: (newDateRange: string) => void;
  datePeriod: string;
  setDatePeriod: (newDatePeriod: string) => void;
  startDate: string | null;
  setStartDate: (newStartDate: string | null) => void;
  endDate: string | null;
  setEndDate: (newEndDate: string | null) => void;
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

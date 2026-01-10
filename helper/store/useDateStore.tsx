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
  defaultState: DefaultState;
  setDefaultState: (newDefaultState: DefaultState) => void;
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
      defaultState: {
        dateRange: "today",
        datePeriod: formatDateBar(new Date()),
        startDate: formatDateRange(new Date(), "start"),
        endDate: formatDateRange(new Date(), "end"),
      },
      setDefaultState: (newDefaultState) =>
        set({ defaultState: newDefaultState }),
      reset: () => {
        set({
          dateRange: get().defaultState.dateRange,
          datePeriod: get().defaultState.datePeriod,
          startDate: get().defaultState.startDate,
          endDate: get().defaultState.endDate,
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

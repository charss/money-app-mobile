import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { formatDateBar, formatDateRange, getTemporalStatus } from "../dateUtil";
import { getCalendars } from "expo-localization";
import { formatInTimeZone } from "date-fns-tz";
import {
  add,
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from "date-fns";

export enum DateTemporalStatus {
  PAST = "PAST",
  PRESENT = "PRESENT",
  FUTURE = "FUTURE",
}

interface DateState {
  dateRange: string;
  setDateRange: (newDateRange: string) => void;
  datePeriod: string;
  setDatePeriod: (newDatePeriod: string) => void;
  startDate: string | null;
  setStartDate: (newStartDate: string | null) => void;
  updateDateRange: (newRange: string) => void;
  shiftDateRange: (direction: "add" | "sub") => void;
  endDate: string | null;
  setEndDate: (newEndDate: string | null) => void;
  dateStatus: DateTemporalStatus;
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
      dateStatus: DateTemporalStatus.PRESENT,
      updateDateRange: (newRange: string) => {
        const timezone = getCalendars()[0].timeZone;
        const CURRENT_DATE = new Date();

        let newStartDate: string | null = null;
        let newEndDate: string | null = null;
        let newDatePeriod: string = "All Time";

        if (newRange === "all time") {
          newStartDate = null;
          newEndDate = null;
          newDatePeriod = "All Time";
        } else if (newRange === "today") {
          newStartDate = formatDateRange(CURRENT_DATE, "start");
          newEndDate = formatDateRange(CURRENT_DATE, "end");
          newDatePeriod = formatDateBar(CURRENT_DATE);
          console.log("TODAY", { newStartDate, newEndDate, newDatePeriod });
        } else if (newRange === "year") {
          newStartDate = formatInTimeZone(
            startOfYear(CURRENT_DATE),
            timezone!,
            "yyyy-MM-dd HH:mm",
          );
          newEndDate = formatInTimeZone(
            endOfYear(CURRENT_DATE),
            timezone!,
            "yyyy-MM-dd HH:mm",
          );
          newDatePeriod = format(new Date(newStartDate), "yyyy");
        } else if (newRange === "month") {
          newStartDate = formatInTimeZone(
            startOfMonth(CURRENT_DATE),
            timezone!,
            "yyyy-MM-dd HH:mm",
          );
          newEndDate = formatInTimeZone(
            endOfMonth(CURRENT_DATE),
            timezone!,
            "yyyy-MM-dd HH:mm",
          );
          newDatePeriod = format(CURRENT_DATE, "MMMM yyyy");
        } else if (newRange === "week") {
          const start = startOfWeek(CURRENT_DATE);
          const end = endOfWeek(CURRENT_DATE);
          newStartDate = formatInTimeZone(start, timezone!, "yyyy-MM-dd HH:mm");
          newEndDate = formatInTimeZone(end, timezone!, "yyyy-MM-dd HH:mm");

          let formatStartDate = newStartDate.substring(8, 10);

          if (newStartDate.substring(0, 4) !== newEndDate.substring(0, 4)) {
            formatStartDate = format(newStartDate, "dd MMM yyy");
          } else if (
            newStartDate.substring(5, 7) !== newEndDate.substring(5, 7)
          ) {
            formatStartDate = format(newStartDate, "dd MMM");
          }
          newDatePeriod = `${formatStartDate} - ${format(newEndDate, "dd MMM yyy")}`;
        }

        set({
          dateRange: newRange,
          startDate: newStartDate,
          endDate: newEndDate,
          datePeriod: newDatePeriod,
          dateStatus: getTemporalStatus(newStartDate, newEndDate),
        });
      },
      shiftDateRange: (direction: "add" | "sub") => {
        const { dateRange, startDate } = get();
        if (!startDate || dateRange === "all time") return;

        const addOrSub = direction === "add" ? 1 : -1;
        let newStartDate = new Date(`${startDate!}Z`);
        let newEndDate = newStartDate;
        let label = "";

        if (dateRange === "today") {
          newStartDate = newEndDate = add(newStartDate, { days: addOrSub });
          label = formatDateBar(newStartDate);
        } else if (dateRange === "year") {
          newStartDate = add(newStartDate, { years: addOrSub });
          newEndDate = endOfYear(newStartDate);
          label = format(newStartDate, "yyyy");
        } else if (dateRange === "month") {
          newStartDate = add(newStartDate, { months: addOrSub });
          newEndDate = endOfMonth(newStartDate);
          label = format(newStartDate, "MMMM yyyy");
        } else if (dateRange === "week") {
          newStartDate = add(newStartDate, { weeks: addOrSub });
          newEndDate = endOfWeek(newStartDate);
          let formatStartDate = newStartDate.getDate().toString();
          if (newStartDate.getFullYear() !== newEndDate.getFullYear()) {
            formatStartDate = format(newStartDate, "dd MMM yyy");
          } else if (newStartDate.getMonth() !== newEndDate.getMonth()) {
            formatStartDate = format(newStartDate, "dd MMM");
          }
          label = `${formatStartDate} - ${format(newEndDate, "dd MMM yyy")}`;
        }

        const finalStart = formatDateRange(newStartDate, "start");
        const finalEnd = formatDateRange(newEndDate, "end");

        set({
          startDate: finalStart,
          endDate: finalEnd,
          datePeriod: label,
          dateStatus: getTemporalStatus(finalStart, finalEnd),
        });
      },
      reset: () => {
        const { dateRange, updateDateRange } = get();

        if (dateRange === "all time") {
          set({
            startDate: null,
            endDate: null,
            datePeriod: "All Time",
            dateStatus: DateTemporalStatus.PRESENT,
          });
          return;
        } else {
          updateDateRange(dateRange);
        }
      },
    }),
    {
      name: "date-store",
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: (state) => {
        return (rehydratedState, error) => {
          if (rehydratedState)
            rehydratedState.updateDateRange(rehydratedState.dateRange);
        };
      },
    },
  ),
);

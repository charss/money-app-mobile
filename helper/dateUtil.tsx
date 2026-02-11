import { format, formatInTimeZone } from "date-fns-tz";
import {
  formatDistanceToNow,
  isBefore,
  isToday,
  isWithinInterval,
  parseISO,
} from "date-fns";

export enum DateTemporalStatus {
  PAST = "past",
  PRESENT = "present",
  FUTURE = "future",
}

const deviceTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export const formatDateRange = (toFormat: Date, type: string): string => {
  let format = "yyyy-MM-dd'T'";
  format += type === "start" ? "00:00:00" : "23:59:59";
  return formatInTimeZone(toFormat, deviceTimeZone, format);
};

export const formatDateBar = (toFormat: Date): string => {
  return format(toFormat, "iii, dd MMM yyy").toUpperCase();
};

export const getTemporalStatus = (
  startStr: string | null,
  endStr: string | null,
): DateTemporalStatus => {
  if (!startStr || !endStr) return DateTemporalStatus.PRESENT;

  const now = new Date();
  const start = new Date(startStr);
  const end = new Date(endStr);

  if (isWithinInterval(now, { start, end })) return DateTemporalStatus.PRESENT;
  else if (isBefore(now, start)) return DateTemporalStatus.FUTURE;
  else return DateTemporalStatus.PAST;
};

export const formatDateToLocalISO = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const parseLocalISOTime = (dateStr: string) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const prepareTransactionDate = (
  dateStatus: DateTemporalStatus,
  selectedDate?: Date,
  startDate?: string | null,
  endDate?: string | null,
) => {
  const now = new Date();

  if (selectedDate) {
    const isToday = selectedDate.toDateString() === now.toDateString();
    if (isToday) return now.toISOString();
    return formatDateRange(selectedDate, selectedDate < now ? "end" : "start");
  }

  if (dateStatus === DateTemporalStatus.PRESENT) return now.toISOString();
  if (dateStatus === DateTemporalStatus.FUTURE && startDate)
    return formatDateRange(new Date(startDate), "start");
  if (dateStatus === DateTemporalStatus.PAST && endDate)
    return formatDateRange(new Date(endDate), "end");

  return now.toISOString();
};

export const getTimeRemaining = (dateString: string | null) => {
  if (!dateString) return "Set date";
  try {
    const cleanDate = parseLocalISOTime(dateString);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isBefore(cleanDate, today)) return "Past due";
    if (isToday(cleanDate)) return "Due today";

    return `${formatDistanceToNow(cleanDate)} left`;
  } catch (e) {
    return "Set date";
  }
};

export const formatBudgetDateRange = (startDate?: string, endDate?: string) => {
  if (!startDate || !endDate) return "--- — ---";
  try {
    const start = parseISO(startDate);
    const end = parseISO(endDate);
    return `${format(start, "MMM d")} — ${format(end, "MMM d")}`;
  } catch (e) {
    return `${startDate} — ${endDate}`;
  }
};

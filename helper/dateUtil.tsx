import { format, formatInTimeZone } from "date-fns-tz";
import { DateTemporalStatus } from "./store/useDateStore";
import { isBefore, isWithinInterval } from "date-fns";

const deviceTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export const formatDateRange = (toFormat: Date, type: string): string => {
  let format = "yyyy-MM-dd'T'";
  format += type === "start" ? "00:00:00" : "23:59:59";

  let localFormatted = formatInTimeZone(toFormat, deviceTimeZone, format);
  return localFormatted;
};

export const formatDateBar = (toFormat: Date): string => {
  let x = format(toFormat, "iii, dd MMM yyy").toUpperCase();
  return x;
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

export const toLocalISO = (date: Date) => {
  return new Date(date).toISOString().split(".")[0].replace("Z", "");
};

export const prepareTransactionDate = (
  dateStatus: DateTemporalStatus,
  selectedDate?: Date,
  startDate?: string | null,
  endDate?: string | null,
) => {
  const now = new Date();

  if (selectedDate) {
    const today = new Date().toDateString();
    const isToday = selectedDate.toDateString() === today;

    if (isToday) return now.toISOString();

    const isPast = selectedDate < now;
    return formatDateRange(selectedDate, isPast ? "end" : "start");
  }

  if (dateStatus === DateTemporalStatus.PRESENT) return now.toISOString();
  if (dateStatus === DateTemporalStatus.FUTURE && startDate)
    return formatDateRange(new Date(startDate), "start");
  if (dateStatus === DateTemporalStatus.PAST && endDate)
    return formatDateRange(new Date(endDate), "end");

  return now.toISOString();
};

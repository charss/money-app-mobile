import { format, formatInTimeZone } from "date-fns-tz";

const deviceTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export const formatDateRange = (toFormat: Date, type: string): string => {
  let format = "yyyy-MM-dd'T'";
  format += type === "start" ? "00:00:00" : "23:59:59";

  let localFormatted = formatInTimeZone(toFormat, deviceTimeZone, format);
  return localFormatted
};

export const formatDateBar = (toFormat: Date): string => {
  let x = format(toFormat, "iii, dd MMM yyy").toUpperCase();
  return x;
};

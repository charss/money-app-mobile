import { formatDateBar, formatDateRange } from "@/helper/dateUtil";
import { useDateStore } from "@/helper/store/useDateStore";
import {
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from "date-fns";
import { formatInTimeZone } from "date-fns-tz";
import { getCalendars } from "expo-localization";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ActionSheet, { SheetManager } from "react-native-actions-sheet";

export default function DatePeriodMenuSheet() {
  const dateRange = useDateStore((state) => state.dateRange);
  const setStartDate = useDateStore((state) => state.setStartDate);
  const setEndDate = useDateStore((state) => state.setEndDate);
  const setDatePeriod = useDateStore((state) => state.setDatePeriod);
  const setDateRange = useDateStore((state) => state.setDateRange);
  const setIsPresent = useDateStore((state) => state.setIsPresent);

  const timezone = getCalendars()[0].timeZone;

  const handleChangeDateRange = (newDateRange: string) => {
    const CURRENT_DATE = new Date();
    let newStartDate: string | null = null;
    let newEndDate: string | null = null;
    let newDatePeriod: string = "All Time";

    setDateRange(newDateRange);
    setIsPresent(true);

    if (newDateRange === "all time") {
      newStartDate = null;
      newEndDate = null;
      newDatePeriod = "All Time";
    } else if (newDateRange === "today") {
      newStartDate = formatDateRange(CURRENT_DATE, "start");
      newEndDate = formatDateRange(CURRENT_DATE, "end");
      newDatePeriod = formatDateBar(CURRENT_DATE);
    } else if (newDateRange === "year") {
      newStartDate = formatInTimeZone(startOfYear(CURRENT_DATE), timezone!, "yyyy-MM-dd HH:mm");
      newEndDate = formatInTimeZone(endOfYear(CURRENT_DATE), timezone!, "yyyy-MM-dd HH:mm");
      newDatePeriod = format(new Date(newStartDate), "yyyy");
    } else if (newDateRange === "month") {
      newStartDate = formatInTimeZone(startOfMonth(CURRENT_DATE), timezone!, "yyyy-MM-dd HH:mm");
      newEndDate = formatInTimeZone(endOfMonth(CURRENT_DATE), timezone!, "yyyy-MM-dd HH:mm");
      newDatePeriod = format(CURRENT_DATE, "MMMM yyyy");
    } else if (newDateRange === "week") {
      const start = startOfWeek(CURRENT_DATE);
      const end = endOfWeek(CURRENT_DATE);
      newStartDate = formatInTimeZone(start, timezone!, "yyyy-MM-dd HH:mm");
      newEndDate = formatInTimeZone(end, timezone!, "yyyy-MM-dd HH:mm");

      let formatStartDate = newStartDate.substring(8, 10);

      if (newStartDate.substring(0, 4) !== newEndDate.substring(0, 4)) {
        formatStartDate = format(newStartDate, "dd MMM yyy");
      } else if (newStartDate.substring(5, 7) !== newEndDate.substring(5, 7)) {
        formatStartDate = format(newStartDate, "dd MMM");
      }

      newDatePeriod = `${formatStartDate} - ${format(newEndDate,"dd MMM yyy")}`;
    }

    setStartDate(newStartDate);
    setEndDate(newEndDate);
    setDatePeriod(newDatePeriod);
    SheetManager.hide("date-period-menu-sheet");
  };

  const renderBox = (id: string, label: string, disabled: boolean = false) => {
    const isActive = dateRange === id;

    return (
      <Pressable
        onPress={() => !disabled && handleChangeDateRange(id)}
        style={({ pressed }) => [
          styles.box,
          isActive ? styles.activeBox : styles.inactiveBox,
          disabled && styles.disabledBox,
          pressed && !disabled && styles.pressedBox,
          id === "select range" && styles.fullWidth,
        ]}
        disabled={disabled}
      >
        <Text style={[
          styles.boxTitle,
          isActive ? styles.activeText : styles.inactiveText,
          disabled && styles.disabledText
        ]}>
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <ActionSheet
      containerStyle={styles.sheetContainer}
      gestureEnabled={true}
      indicatorStyle={{ backgroundColor: '#E2E8F0', width: 40 }}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Select Period</Text>
      </View>
      <View style={styles.grid}>
        {renderBox("select range", "Select Range", true)}
        <View style={styles.row}>
          {renderBox("today", "Today")}
          {renderBox("all time", "All Time")}
        </View>
        <View style={styles.row}>
          {renderBox("week", "Week")}
          {renderBox("month", "Month")}
        </View>
        <View style={styles.row}>
          {renderBox("year", "Year")}
          {renderBox("select date", "Select Date", true)}
        </View>
      </View>
    </ActionSheet>
  );
}

const styles = StyleSheet.create({
  sheetContainer: {
    paddingBottom: 40,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: '#FFFFFF',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  grid: {
    paddingHorizontal: 20,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  box: {
    flex: 1,
    height: 64,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  fullWidth: {
    flex: 0,
    width: '100%',
  },
  activeBox: {
    backgroundColor: "#33b3b5",
    borderColor: "#10B981",
  },
  inactiveBox: {
    backgroundColor: "#F1F5F9",
    borderColor: "#F1F5F9",
  },
  disabledBox: {
    backgroundColor: "#FFFFFF",
    borderColor: "#F1F5F9",
    opacity: 0.6,
  },
  pressedBox: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  boxTitle: {
    fontWeight: "600",
    fontSize: 15,
  },
  activeText: {
    color: "#FFFFFF",
  },
  inactiveText: {
    color: "#475569",
  },
  disabledText: {
    color: "#CBD5E1",
  },
});
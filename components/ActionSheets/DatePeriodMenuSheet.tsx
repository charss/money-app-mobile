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
  const setDefaultState = useDateStore((state) => state.setDefaultState);

  const timezone = getCalendars()[0].timeZone;
  const CURRENT_DATE: Date = new Date();

  const handleChangeDateRange = (newDateRange: string) => {
    let newStartDate: string | null = null;
    let newEndDate: string | null = null;
    let newDatePeriod: string = "ALL TIME";

    setDateRange(newDateRange);
    setIsPresent(true);

    if (newDateRange === "all time") {
      newStartDate = null;
      newEndDate = null;
      newDatePeriod = "ALL TIME";
    } else if (newDateRange === "today") {
      newStartDate = formatDateRange(CURRENT_DATE, "start");
      newEndDate = formatDateRange(CURRENT_DATE, "end");
      newDatePeriod = formatDateBar(CURRENT_DATE);
    } else if (newDateRange === "year") {
      newStartDate = formatInTimeZone(
        startOfYear(CURRENT_DATE),
        timezone!,
        "yyyy-MM-dd HH:mm"
      );
      newEndDate = formatInTimeZone(
        endOfYear(CURRENT_DATE),
        timezone!,
        "yyyy-MM-dd HH:mm"
      );
      newDatePeriod = format(newStartDate, "'Year' yyy");
    } else if (newDateRange === "month") {
      newStartDate = formatInTimeZone(
        startOfMonth(CURRENT_DATE),
        timezone!,
        "yyyy-MM-dd HH:mm"
      );
      newEndDate = formatInTimeZone(
        endOfMonth(CURRENT_DATE),
        timezone!,
        "yyyy-MM-dd HH:mm"
      );

      newDatePeriod = format(CURRENT_DATE, "MMMM yyy");
    } else if (newDateRange === "week") {
      newStartDate = formatInTimeZone(
        startOfWeek(CURRENT_DATE),
        timezone!,
        "yyyy-MM-dd HH:mm"
      );
      newEndDate = formatInTimeZone(
        endOfWeek(CURRENT_DATE),
        timezone!,
        "yyyy-MM-dd HH:mm"
      );

      let formatStartDate = newStartDate.substring(8, 10);

      if (newStartDate.substring(0, 4) !== newEndDate.substring(0, 4)) {
        formatStartDate = format(newStartDate, "dd MMM yyy");
      } else if (newStartDate.substring(5, 7) !== newEndDate.substring(5, 7)) {
        formatStartDate = format(newStartDate, "dd MMM");
      }

      newDatePeriod = `${formatStartDate} - ${format(
        newEndDate,
        "dd MMM yyy"
      )}`;
    }
    setStartDate(newStartDate);
    setEndDate(newEndDate);
    setDatePeriod(newDatePeriod);
    setDefaultState({
      dateRange: newDateRange,
      datePeriod: newDatePeriod,
      startDate: newStartDate,
      endDate: newEndDate,
    });

    SheetManager.hide("date-period-menu-sheet");
  };

  const renderBox = (period: string, disabled: boolean = false) => {
    let text = "Today";
    let bgColor = "#e3e3e3";

    if (period === dateRange) {
      bgColor = "#5fad78";
    } else if (disabled) {
      bgColor = "#f9f9f9";
    }

    if (period === "all time") {
      text = "All Time";
    } else if (period === "year") {
      text = "Year";
    } else if (period === "month") {
      text = "Month";
    } else if (period === "week") {
      text = "Week";
    } else if (period === "select date") {
      text = "Select Date";
    } else if (period === "select range") {
      return (
        <Pressable
          onPress={() => {
            handleChangeDateRange(period);
          }}
          style={() => [
            styles.largeBox,
            {
              backgroundColor: bgColor,
            },
          ]}
          disabled={disabled}
        >
          <Text
            style={[
              styles.boxTitle,
              {
                color: disabled ? "#b3b3b3" : "",
              },
            ]}
          >
            Select Range
          </Text>
        </Pressable>
      );
    }

    return (
      <Pressable
        onPress={() => {
          handleChangeDateRange(period);
        }}
        style={() => [
          styles.box,
          {
            backgroundColor: bgColor,
          },
        ]}
        disabled={disabled}
      >
        <Text
          style={[
            styles.boxTitle,
            {
              color: disabled ? "#b3b3b3" : "",
            },
          ]}
        >
          {text}
        </Text>
      </Pressable>
    );
  };

  return (
    <ActionSheet
      containerStyle={{
        height: "55%",
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 10,
      }}
      gestureEnabled={true}
    >
      <View style={styles.container}>
        {renderBox("select range", true)}
        <View style={styles.groupColumn}>
          <View style={styles.column}>
            {renderBox("all time")}
            {renderBox("select date", true)}
            {renderBox("week")}
          </View>
          <View style={styles.column}>
            {renderBox("today")}
            {renderBox("year")}
            {renderBox("month")}
          </View>
        </View>
      </View>
    </ActionSheet>
  );
}
const styles = StyleSheet.create({
  container: {
    padding: 5,
    height: "100%",
    width: "100%",
    gap: 10,
  },
  largeBox: {
    height: "20%",
    backgroundColor: "#e3e3e3",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  groupColumn: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
    gap: 10,
  },
  column: {
    flex: 1,
    gap: 10,
  },
  box: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    borderRadius: 10,
    width: "100%",
  },
  boxTitle: {
    fontWeight: "400",
    fontSize: 18,
  },
});

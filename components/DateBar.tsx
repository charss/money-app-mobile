import { formatDateBar, formatDateRange } from "@/helper/dateUtil";
import { useDateStore } from "@/helper/store/useDateStore";
import {
  add,
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  isThisMonth,
  isThisWeek,
  isThisYear,
  isToday,
} from "date-fns";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SheetManager } from "react-native-actions-sheet";

export default function DateBar() {
  const { 
    datePeriod, dateRange, startDate, isPresent, 
    setIsPresent, setDatePeriod, setStartDate, setEndDate 
  } = useDateStore();

  const handleIncOrDecDate = (type: string) => {
    const addOrSub = type === "add" ? 1 : -1;
    let newStartDate = new Date(`${startDate!}Z`);
    let newEndDate = newStartDate;
    let formatDate = "";

    if (dateRange === "today") {
      newStartDate = newEndDate = add(newStartDate, { days: addOrSub });
      setIsPresent(isToday(newStartDate));
      formatDate = formatDateBar(newStartDate);
    } else if (dateRange === "year") {
      newStartDate = add(newStartDate, { years: addOrSub });
      newEndDate = endOfYear(newStartDate);
      setIsPresent(isThisYear(newStartDate));
      formatDate = format(newStartDate, "'Year' yyyy");
    } else if (dateRange === "month") {
      newStartDate = add(newStartDate, { months: addOrSub });
      newEndDate = endOfMonth(newStartDate);
      setIsPresent(isThisMonth(newStartDate));
      formatDate = format(newStartDate, "MMMM yyyy");
    } else if (dateRange === "week") {
      newStartDate = add(newStartDate, { weeks: addOrSub });
      newEndDate = endOfWeek(newStartDate);
      setIsPresent(isThisWeek(newStartDate));
      let formatStartDate = newStartDate.getDate().toString();
      if (newStartDate.getFullYear() !== newEndDate.getFullYear()) {
        formatStartDate = format(newStartDate, "dd MMM yyy");
      } else if (newStartDate.getMonth() !== newEndDate.getMonth()) {
        formatStartDate = format(newStartDate, "dd MMM");
      }

      formatDate = `${formatStartDate} - ${format(newEndDate, "dd MMM yyy")}`;
    }

    setStartDate(formatDateRange(newStartDate, "start"));
    setEndDate(formatDateRange(newEndDate, "end"));
    setDatePeriod(formatDate);
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => handleIncOrDecDate("sub")}
        style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}
        disabled={dateRange === "all time"}
      >
        <ChevronLeft
          strokeWidth={2}
          size={24}
          color={dateRange === "all time" ? "#CBD5E1" : "#1E293B"}
        />
      </Pressable>

      <View style={styles.centerContainer}>
        <Pressable
          style={[
            styles.pill,
            !isPresent && styles.notPresentPill
          ]}
          onPress={() => SheetManager.show("date-period-menu-sheet")}
        >
          <Text style={[styles.dateText, !isPresent && styles.notPresentText]}>
            {datePeriod}
          </Text>
          <ChevronDown 
            strokeWidth={2.5} 
            size={14} 
            color={!isPresent ? "#B45309" : "#64748B"} 
          />
        </Pressable>
      </View>

      <Pressable
        onPress={() => handleIncOrDecDate("add")}
        style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}
        disabled={dateRange === "all time"}
      >
        <ChevronRight
          strokeWidth={2}
          size={24}
          color={dateRange === "all time" ? "#CBD5E1" : "#1E293B"}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    height: 60,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  navButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 22,
  },
  pressed: {
    backgroundColor: "#F1F5F9",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  notPresentPill: {
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  dateText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
    marginRight: 6,
  },
  notPresentText: {
    color: "#B45309",
  },
});
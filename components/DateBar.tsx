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
import { ChevronDown, ChevronsLeft, ChevronsRight } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SheetManager } from "react-native-actions-sheet";
export default function DateBar() {
  const datePeriod = useDateStore((state) => state.datePeriod);
  const dateRange = useDateStore((state) => state.dateRange);
  const startDate = useDateStore((state) => state.startDate);
  const isPresent = useDateStore((state) => state.isPresent);
  const setIsPresent = useDateStore((state) => state.setIsPresent);
  const setDatePeriod = useDateStore((state) => state.setDatePeriod);
  const setStartDate = useDateStore((state) => state.setStartDate);
  const setEndDate = useDateStore((state) => state.setEndDate);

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
      formatDate = format(newStartDate, "'Year' yyy");
    } else if (dateRange === "month") {
      newStartDate = add(newStartDate, { months: addOrSub });
      newEndDate = endOfMonth(newStartDate);
      setIsPresent(isThisMonth(newStartDate));
      formatDate = format(newStartDate, "MMMM yyy");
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
      <View style={styles.dateSection}>
        <Pressable
          onPress={async () => handleIncOrDecDate("sub")}
          style={styles.dateControl}
          disabled={dateRange === "all time"}
        >
          <ChevronsLeft
            strokeWidth={1.25}
            size={36}
            color={dateRange === "all time" ? "#bababa" : "#000"}
          />
        </Pressable>
        <View style={styles.datePeriodView}>
          <Pressable
            style={[
              styles.datePeriod,
              {
                backgroundColor: !isPresent ? "#fab770" : "#e3e3e3",
              },
            ]}
            onPress={() => {
              SheetManager.show("date-period-menu-sheet");
            }}
          >
            <Text style={styles.datePeriodText}>{datePeriod}</Text>
            <ChevronDown strokeWidth={1.8} size={18} />
          </Pressable>
        </View>
        <Pressable
          onPress={async () => handleIncOrDecDate("add")}
          style={styles.dateControl}
          disabled={dateRange === "all time"}
        >
          <ChevronsRight
            strokeWidth={1.25}
            size={36}
            color={dateRange === "all time" ? "#bababa" : "#000"}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    maxHeight: 50,
    justifyContent: "center",
  },
  dateSection: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  datePeriodView: {
    flex: 2,
    textAlign: "center",
    justifyContent: "center",
    alignItems: "center",
  },
  datePeriod: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#e3e3e3",
    padding: 8,
    paddingLeft: 15,
    borderRadius: 20,
  },
  datePeriodText: {
    fontSize: 15,
    marginRight: 10,
  },
  dateControl: {
    justifyContent: "center",
    padding: 20,
    paddingHorizontal: 10,
  },
});

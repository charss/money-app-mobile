import { dateBarStyles } from "@/assets/styles/dateBarStyles";
import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import { DateTemporalStatus, useDateStore } from "@/helper/store/useDateStore";
import { add, format, isSameMonth, startOfMonth } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function DateBarBudget() {
  const { datePeriod, setDatePeriod, month, setMonth, year, setYear } =
    useDateBudgetStore();

  const viewDate = new Date(year, month - 1, 1);
  const today = startOfMonth(new Date());

  let dateStatus = DateTemporalStatus.PRESENT;
  if (
    isSameMonth(viewDate, today) &&
    viewDate.getFullYear() === today.getFullYear()
  ) {
    dateStatus = DateTemporalStatus.PRESENT;
  } else if (viewDate > today) {
    dateStatus = DateTemporalStatus.FUTURE;
  } else {
    dateStatus = DateTemporalStatus.PAST;
  }

  const isPast = dateStatus === DateTemporalStatus.PAST;
  const isFuture = dateStatus === DateTemporalStatus.FUTURE;

  const handleIncOrDecDate = (type: string) => {
    const addOrSub = type === "add" ? 1 : -1;
    let newDate = new Date(year, month - 1, 10);
    newDate = add(newDate, { months: addOrSub });

    setMonth(newDate.getMonth() + 1);
    setYear(newDate.getFullYear());
    setDatePeriod(format(newDate, "LLLL yyyy"));
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => handleIncOrDecDate("sub")}
        style={({ pressed }) => [
          dateBarStyles.chevronNavButton,
          pressed && styles.pressed,
        ]}
      >
        <ChevronLeft strokeWidth={2} size={24} color="#1E293B" />
      </Pressable>

      <View style={styles.centerContainer}>
        <View
          style={[
            dateBarStyles.pill,
            isPast && dateBarStyles.pastPill,
            isFuture && dateBarStyles.futurePill,
          ]}
        >
          <Text
            style={[
              dateBarStyles.dateText,
              isPast && dateBarStyles.pastText,
              isFuture && dateBarStyles.futureText,
            ]}
          >
            {datePeriod}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={() => handleIncOrDecDate("add")}
        style={({ pressed }) => [
          dateBarStyles.chevronNavButton,
          pressed && styles.pressed,
        ]}
      >
        <ChevronRight strokeWidth={2} size={24} color="#1E293B" />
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
  pressed: {
    backgroundColor: "#F1F5F9",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
  },
});

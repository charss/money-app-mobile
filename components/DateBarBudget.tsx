import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import { useDateStore } from "@/helper/store/useDateStore";
import { add, format, isThisMonth } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function DateBarBudget() {
  const { datePeriod, setDatePeriod, month, setMonth, year, setYear } = useDateBudgetStore();
  const { isPresent, setIsPresent } = useDateStore();

  const handleIncOrDecDate = (type: string) => {
    const addOrSub = type === "add" ? 1 : -1;
    let newStartDate = new Date(`${year}-${month}-10T00:00:00Z`);

    newStartDate = add(newStartDate, { months: addOrSub });
    setIsPresent(isThisMonth(newStartDate));

    setMonth(newStartDate.getMonth() + 1);
    setYear(newStartDate.getFullYear());
    setDatePeriod(format(newStartDate, "LLLL yyy"));
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => handleIncOrDecDate("sub")}
        style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}
      >
        <ChevronLeft strokeWidth={2} size={24} color="#1E293B" />
      </Pressable>

      <View style={styles.centerContainer}>
        <View style={[styles.pill, !isPresent && styles.notPresentPill]}>
          <Text style={[styles.dateText, !isPresent && styles.notPresentText]}>
            {datePeriod}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={() => handleIncOrDecDate("add")}
        style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}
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
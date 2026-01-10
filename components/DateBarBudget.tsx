import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import { useDateStore } from "@/helper/store/useDateStore";
import { add, format, isThisMonth } from "date-fns";
import { ChevronDown, ChevronsLeft, ChevronsRight } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
export default function DateBarBudget() {
  const datePeriod = useDateBudgetStore((state) => state.datePeriod);
  const setDatePeriod = useDateBudgetStore((state) => state.setDatePeriod);
  const month = useDateBudgetStore((state) => state.month);
  const setMonth = useDateBudgetStore((state) => state.setMonth);
  const year = useDateBudgetStore((state) => state.year);
  const setYear = useDateBudgetStore((state) => state.setYear);
  const isPresent = useDateStore((state) => state.isPresent);
  const setIsPresent = useDateStore((state) => state.setIsPresent);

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
      <View style={styles.dateSection}>
        <Pressable
          onPress={async () => handleIncOrDecDate("sub")}
          style={styles.dateControl}
        >
          <ChevronsLeft strokeWidth={1.25} size={36} />
        </Pressable>
        <View style={styles.datePeriodView}>
          <View
            style={[
              styles.datePeriod,
              {
                backgroundColor: !isPresent ? "#fab770" : "#e3e3e3",
              },
            ]}
          >
            <Text style={styles.datePeriodText}>{datePeriod}</Text>
            <ChevronDown strokeWidth={1.8} size={18} />
          </View>
        </View>
        <Pressable
          onPress={async () => handleIncOrDecDate("add")}
          style={styles.dateControl}
        >
          <ChevronsRight strokeWidth={1.25} size={36} />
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

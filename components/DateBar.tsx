import { dateBarStyles } from "@/assets/styles/dateBarStyles";
import { DateTemporalStatus } from "@/helper/dateUtil";
import { useDateStore } from "@/helper/store/useDateStore";
import { useSheetActions } from "@/hooks/useSheetAction";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function DateBar() {
  const { datePeriod, dateRange, dateStatus, shiftDateRange } = useDateStore();
  const { openDateMenu } = useSheetActions();

  const isPresent = dateStatus === DateTemporalStatus.PRESENT;
  const isFuture = dateStatus === DateTemporalStatus.FUTURE;
  const isPast = dateStatus === DateTemporalStatus.PAST;

  const pillStyle = [
    dateBarStyles.pill,
    isPast && dateBarStyles.pastPill,
    isFuture && dateBarStyles.futurePill,
  ];

  const contentColor = isPresent ? "#64748B" : isFuture ? "#4338CA" : "#B45309";

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => shiftDateRange("sub")}
        style={({ pressed }) => [
          dateBarStyles.chevronNavButton,
          pressed && styles.pressed,
        ]}
        disabled={dateRange === "all time"}
      >
        <ChevronLeft
          strokeWidth={2}
          size={24}
          color={dateRange === "all time" ? "#CBD5E1" : "#1E293B"}
        />
      </Pressable>

      <View style={styles.centerContainer}>
        <Pressable style={pillStyle} onPress={openDateMenu}>
          <Text
            style={[
              dateBarStyles.dateText,
              isPast && dateBarStyles.pastText,
              isFuture && dateBarStyles.futureText,
            ]}
          >
            {datePeriod}
          </Text>
          <ChevronDown
            style={{ marginLeft: 6 }}
            strokeWidth={2.5}
            size={14}
            color={contentColor}
          />
        </Pressable>
      </View>

      <Pressable
        onPress={() => shiftDateRange("add")}
        style={({ pressed }) => [
          dateBarStyles.chevronNavButton,
          pressed && styles.pressed,
        ]}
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
  pressed: {
    backgroundColor: "#F1F5F9",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
  },
});

import { useDateStore } from "@/helper/store/useDateStore";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ActionSheet, { SheetManager } from "react-native-actions-sheet";

export default function DatePeriodMenuSheet() {
  const { dateRange, updateDateRange } = useDateStore();

  const handleSelection = (id: string) => {
    updateDateRange(id);
    SheetManager.hide("date-period-menu-sheet");
  };

  const renderBox = (id: string, label: string, disabled: boolean = false) => {
    const isActive = dateRange === id;

    return (
      <Pressable
        onPress={() => !disabled && handleSelection(id)}
        style={({ pressed }) => [
          styles.box,
          isActive ? styles.activeBox : styles.inactiveBox,
          disabled && styles.disabledBox,
          pressed && !disabled && styles.pressedBox,
          id === "select range" && styles.fullWidth,
        ]}
        disabled={disabled}
      >
        <Text
          style={[
            styles.boxTitle,
            isActive ? styles.activeText : styles.inactiveText,
            disabled && styles.disabledText,
          ]}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <ActionSheet
      containerStyle={styles.sheetContainer}
      gestureEnabled={true}
      indicatorStyle={{ backgroundColor: "#E2E8F0", width: 40 }}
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
    backgroundColor: "#FFFFFF",
  },
  header: {
    alignItems: "center",
    paddingVertical: 16,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#94A3B8",
    letterSpacing: 0.5,
  },
  grid: {
    paddingHorizontal: 20,
    gap: 12,
  },
  row: {
    flexDirection: "row",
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
    width: "100%",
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

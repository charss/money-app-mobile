import { BottomSheetView } from "@gorhom/bottom-sheet";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Stores
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import { useDateStore } from "@/helper/store/useDateStore";

export default function DatePeriodMenu() {
  const insets = useSafeAreaInsets();
  const { dateRange, updateDateRange } = useDateStore();
  const { closeSheet } = useBottomSheetStore();

  const handleSelection = (id: string) => {
    updateDateRange(id);
    closeSheet();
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
    <BottomSheetView
      style={[styles.content, { paddingBottom: insets.bottom + 20 }]}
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
    </BottomSheetView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
  },
  header: {
    alignItems: "center",
    paddingVertical: 16,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#94A3B8",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  grid: {
    gap: 12,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  box: {
    flex: 1,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  fullWidth: {
    flex: 0,
    width: "100%",
  },
  activeBox: {
    backgroundColor: "#33b3b5",
    borderColor: "#33b3b5",
  },
  inactiveBox: {
    backgroundColor: "#F8FAFC",
    borderColor: "#F1F5F9",
  },
  disabledBox: {
    backgroundColor: "transparent",
    borderColor: "#F1F5F9",
    borderStyle: "dashed",
    opacity: 0.5,
  },
  pressedBox: {
    opacity: 0.7,
    transform: [{ scale: 0.97 }],
  },
  boxTitle: {
    fontWeight: "700",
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

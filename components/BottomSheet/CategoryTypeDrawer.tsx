import { Ionicons } from "@expo/vector-icons";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import { useCategoryStore } from "@/helper/store/useCategoryStore";
import { toTitleCase } from "@/helper/textUtil";
import { CategoryTypes } from "@/types/CategoryTypes";

export default function CategoryTypeDrawer() {
  const insets = useSafeAreaInsets();
  const { category, updateField } = useCategoryStore();
  const { closeSheet } = useBottomSheetStore();

  const handleSetCategoryType = (type: CategoryTypes) => {
    updateField("type", type);
    closeSheet();
  };

  const types = [
    {
      id: CategoryTypes.EXPENSE,
      icon: "trending-down-outline",
      desc: "Money going out",
      color: "#ef4444",
    },
    {
      id: CategoryTypes.INCOME,
      icon: "trending-up-outline",
      desc: "Money coming in",
      color: "#10b981",
    },
  ];

  return (
    <BottomSheetView
      style={[styles.content, { paddingBottom: insets.bottom + 20 }]}
    >
      <Text style={styles.sheetHeader}>Category Type</Text>

      <View style={styles.list}>
        {types.map((item) => {
          const isActive = category.type === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => handleSetCategoryType(item.id)}
              style={({ pressed }) => [
                styles.optionRow,
                isActive && styles.activeRow,
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.iconBox,
                  isActive && { backgroundColor: item.color },
                ]}
              >
                <Ionicons
                  name={item.icon as any}
                  size={22}
                  color={isActive ? "#fff" : "#64748b"}
                />
              </View>

              <View style={styles.textContainer}>
                <Text style={[styles.typeName, isActive && styles.activeText]}>
                  {toTitleCase(item.id)}
                </Text>
                <Text style={styles.typeDesc}>{item.desc}</Text>
              </View>

              {isActive && (
                <Ionicons
                  name="checkmark-circle"
                  size={24}
                  color={item.color}
                />
              )}
            </Pressable>
          );
        })}
      </View>
    </BottomSheetView>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    borderRadius: 35,
    backgroundColor: "#fff",
  },
  content: {
    paddingHorizontal: 20,
  },
  sheetHeader: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1e293b",
    textAlign: "center",
    marginVertical: 15,
  },
  list: {
    gap: 12,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 22,
    backgroundColor: "#f8fafc",
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  activeRow: {
    backgroundColor: "#f1f5f9",
    borderColor: "#e2e8f0",
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  textContainer: {
    flex: 1,
  },
  typeName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#334155",
  },
  activeText: {
    color: "#0f172a",
  },
  typeDesc: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 2,
  },
});

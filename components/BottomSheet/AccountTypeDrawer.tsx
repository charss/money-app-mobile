import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetView
} from "@gorhom/bottom-sheet";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAccountStore } from "@/helper/store/useAccountStore";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import { toTitleCase } from "@/helper/textUtil";
import { AccountType } from "@/types/AccountTypes";

export default function AccountTypeDrawer() {
  const insets = useSafeAreaInsets();
  const { account, updateField, changeType } = useAccountStore();
  const { closeSheet } = useBottomSheetStore();

  const handleSetAccountType = (type: AccountType) => {
    updateField("account_type", type);
    changeType();
    closeSheet();
  };

  const types = [
    {
      id: AccountType.regular,
      icon: "wallet-outline",
      // desc: "Daily spending & bills",
    },
    {
      id: AccountType.savings,
      icon: "leaf-outline",
      // desc: "Long-term growth"
    },
    {
      id: AccountType.debt,
      icon: "card-outline",
      // desc: "Credit cards & loans",
    },
  ];

  return (
    <BottomSheetView
      style={[styles.content, { paddingBottom: insets.bottom + 20 }]}
    >
      <Text style={styles.sheetHeader}>Account Type</Text>

      <View style={styles.list}>
        {types.map((item) => {
          const isActive = account.account_type === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => handleSetAccountType(item.id)}
              style={({ pressed }) => [
                styles.optionRow,
                isActive && styles.activeRow,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.iconBox, isActive && styles.activeIconBox]}>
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
                {/* <Text style={styles.typeDesc}>{item.desc}</Text> */}
              </View>

              {isActive && (
                <Ionicons name="checkmark-circle" size={24} color="#3b82f6" />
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
    borderRadius: 20,
    backgroundColor: "#f8fafc",
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  activeRow: {
    backgroundColor: "#eff6ff",
    borderColor: "#3b82f6",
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
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  activeIconBox: {
    backgroundColor: "#3b82f6",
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
    color: "#1e40af",
  },
  typeDesc: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 2,
  },
});

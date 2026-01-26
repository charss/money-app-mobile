import { Ionicons } from "@expo/vector-icons";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { globalStyles } from "@/assets/styles/globalStyles";
import { formatDateBar, formatDateRange } from "@/helper/dateUtil";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { formatAmount, toTitleCase } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import {
  deleteTransaction,
  updateTransaction,
} from "@/services/TransactionServices";

import { useSheetActions } from "@/hooks/useSheetAction";
import TopArea from "../NewTransaction/TopArea";

export default function TransactionMenu() {
  const insets = useSafeAreaInsets();
  const db = useDatabase();
  const { payload, closeSheet } = useBottomSheetStore();
  const { description, transactionDate, setTransactionDate } =
    useTransactionStore();
  const { openNewTransaction } = useSheetActions();
  const [showDatePicker, setShowDatePicker] = useState(false);

  if (payload.type !== "TRANSACTION_MENU") return null;
  const { id, type, accountId, categoryId, amount } = payload.data;

  const isAdjustment = type === "system";

  const onDateChange = async (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    if (
      event.type === "dismissed" ||
      (Platform.OS === "android" && event.type === "set")
    ) {
      setShowDatePicker(false);
    }

    if (selectedDate) {
      const now = new Date();
      const isToday = selectedDate.toDateString() === now.toDateString();
      const dateToStore = isToday
        ? now.toISOString()
        : formatDateRange(selectedDate, "start");

      setTransactionDate(dateToStore);

      if (Platform.OS === "android" && event.type === "set" && id) {
        handleConfirm(dateToStore);
      }
    }
  };

  const handleConfirm = async (dateOverride?: string) => {
    if (!id) return;

    const dateToSave = dateOverride || transactionDate;

    await updateTransaction(db, id, {
      transaction_date: dateToSave,
    });
    closeSheet();
  };

  return (
    <BottomSheetView style={{ paddingBottom: insets.bottom + 20 }}>
      <View style={styles.content}>
        <View
          pointerEvents={isAdjustment ? "none" : "auto"}
          style={isAdjustment && { opacity: 0.7 }}
        >
          <TopArea isMenu={true} />
        </View>

        <View style={[globalStyles.dateRow, isAdjustment && { opacity: 0.6 }]}>
          <Pressable
            style={globalStyles.inlineDateButton}
            onPress={() => !isAdjustment && setShowDatePicker(true)}
          >
            <Ionicons name="calendar" size={12} color="#64748b" />
            <Text style={globalStyles.inlineDateText}>
              {formatDateBar(new Date(transactionDate))}
            </Text>
            <Ionicons name="chevron-down" size={12} color="#64748b" />
          </Pressable>
        </View>

        <Pressable
          disabled={isAdjustment}
          style={styles.amountArea}
          onPress={() => {
            openNewTransaction({ isEdit: true });
          }}
        >
          <Text style={styles.typeLabel}>
            {toTitleCase(type || "Transaction")}
          </Text>
          <Text
            style={[styles.amountText, isAdjustment && styles.disabledText]}
          >
            {formatAmount(amount || 0)}
          </Text>

          <Pressable
            disabled={isAdjustment}
            onPress={() => {
              useTransactionStore.getState().triggerFocus();
              openNewTransaction({ isEdit: true });
            }}
            style={styles.descriptionWrapper}
          >
            <Text
              style={[
                styles.descriptionBase,
                !description && styles.placeholderColor,
              ]}
            >
              {isAdjustment
                ? `System Correction: ${description}`
                : description || "No description"}
            </Text>
          </Pressable>
        </Pressable>

        <View style={styles.separator} />

        <View style={styles.footerActions}>
          <Pressable
            style={styles.deleteButton}
            onPress={() => {
              deleteTransaction(db, id, type, accountId, amount, categoryId);
              closeSheet();
            }}
          >
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
            <Text style={styles.deleteText}>Delete Transaction</Text>
          </Pressable>
        </View>

        {showDatePicker && (
          <View
            style={
              Platform.OS === "ios" && globalStyles.embeddedPickerContainer
            }
          >
            <DateTimePicker
              value={new Date(transactionDate)}
              mode="date"
              display={Platform.OS === "ios" ? "inline" : "default"}
              onChange={onDateChange}
              accentColor="#64748b"
            />

            {Platform.OS === "ios" && (
              <View style={styles.pickerActionRow}>
                <Pressable
                  style={[
                    styles.buttonBase,
                    { backgroundColor: "transparent" },
                  ]}
                  onPress={() => setShowDatePicker(false)}
                >
                  <Text style={{ color: "#94A3B8", fontWeight: "600" }}>
                    Close Calendar
                  </Text>
                </Pressable>

                <View style={{ width: 12 }} />

                <Pressable
                  style={[styles.buttonBase, styles.primaryButton]}
                  onPress={() => handleConfirm()}
                >
                  <Text style={styles.confirmBtnText}>Confirm Update</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
      </View>
    </BottomSheetView>
  );
}

const styles = StyleSheet.create({
  sheetBackground: { borderRadius: 35, backgroundColor: "white" },
  indicator: { backgroundColor: "#E2E8F0", width: 40 },
  content: { paddingHorizontal: 20 },
  amountArea: { alignItems: "center", paddingVertical: 20 },
  amountText: { fontSize: 42, fontWeight: "800", color: "#1E293B" },
  typeLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  descriptionWrapper: { paddingHorizontal: 20, marginTop: 8 },
  descriptionBase: { fontSize: 15, color: "#64748B", textAlign: "center" },
  placeholderColor: { color: "#CBD5E1" },
  separator: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 20,
    width: "100%",
  },
  footerActions: { paddingBottom: 10 },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 18,
    backgroundColor: "#FEF2F2",
    gap: 8,
  },
  deleteText: { color: "#EF4444", fontWeight: "700", fontSize: 16 },
  disabledText: { color: "#CBD5E1" },
  confirmBtn: {
    backgroundColor: "#1E293B",
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
    alignItems: "center",
  },
  confirmBtnText: { color: "white", fontWeight: "700" },

  pickerActionRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingBottom: 24,
    marginTop: -5,
  },
  buttonBase: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  primaryButton: {
    backgroundColor: "#1E293B",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  primaryButtonText: {
    color: "white",
    fontSize: 15,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  secondaryButtonText: {
    color: "#64748B",
    fontSize: 15,
    fontWeight: "600",
  },
});

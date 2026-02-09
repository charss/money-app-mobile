import { Ionicons } from "@expo/vector-icons";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { isAfter, isSameDay, startOfDay } from "date-fns";
import React, { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { dateBarStyles } from "@/assets/styles/dateBarStyles";
import { globalStyles } from "@/assets/styles/globalStyles";
import {
  DateTemporalStatus,
  formatDateBar,
  prepareTransactionDate,
} from "@/helper/dateUtil";
import { useDateStore } from "@/helper/store/useDateStore";

import { NewTransaction } from "@/db/schema";
import useTransactionStore from "@/helper/store/useTransactionStore";
import useDatabase from "@/hooks/useDatabase";
import {
  newTransaction,
  updateTransaction,
} from "@/services/TransactionServices";

import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import TopArea from "../NewTransaction/TopArea";
import NumberPad from "../NumberPad";

export default function NewTransactionSheet() {
  const insets = useSafeAreaInsets();
  const db = useDatabase();
  const { payload, closeSheet } = useBottomSheetStore();
  const {
    account,
    category,
    setCategory,
    amount,
    transactionDate,
    setTransactionDate,
    id,
    reset,
    plan
  } = useTransactionStore();
  const { dateStatus } = useDateStore();
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (account?.id && account?.id === category?.transferAccId) {
      console.log("Collision detected across modals - Resetting Category");
      setCategory(null as any);
    }
  }, [account?.id, category?.transferAccId]);

  if (payload.type !== "NEW_TRANSACTION") return null;
  const { isEdit } = payload.data;

  const currentPickerDate = transactionDate
    ? new Date(transactionDate)
    : new Date();
  const today = startOfDay(new Date());
  const selected = startOfDay(currentPickerDate);

  let temporalStatus = DateTemporalStatus.PRESENT;
  if (isSameDay(selected, today)) temporalStatus = DateTemporalStatus.PRESENT;
  else if (isAfter(selected, today)) temporalStatus = DateTemporalStatus.FUTURE;
  else temporalStatus = DateTemporalStatus.PAST;

  const isPast = temporalStatus === DateTemporalStatus.PAST;
  const isFuture = temporalStatus === DateTemporalStatus.FUTURE;
  const iconColor = isPast ? "#B45309" : isFuture ? "#4338CA" : "#64748b";

  const handleAddTransaction = async (
    inputAmount: number,
    description: string | null,
  ) => {
    if (inputAmount === 0) return;

    let toAdd: NewTransaction = {
      amount: inputAmount,
      account_id: account?.id!,
      category_id: category?.id!,
      transaction_date: transactionDate!,
      description: description ?? "",
      plan_id: plan
    };

    if (isEdit) await updateTransaction(db, id!, toAdd);
    else await newTransaction(db, toAdd, account?.balance!);
    reset();

    closeSheet();
  };

  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === "android" || event.type === "dismissed")
      setShowDatePicker(false);

    if (event.type === "set" && selectedDate) {
      const dateToStore = prepareTransactionDate(dateStatus, selectedDate);
      setTransactionDate(dateToStore);
      setShowDatePicker(false);
    }
  };

  return (
    <BottomSheetView
      style={[styles.content, { paddingBottom: insets.bottom + 20 }]}
    >
      <View style={dateBarStyles.dateWrapper}>
        <Pressable
          style={dateBarStyles.dateTrigger}
          onPress={() => setShowDatePicker(!showDatePicker)}
        >
          <Ionicons name="calendar-clear-outline" size={14} color={iconColor} />
          <Text
            style={[
              dateBarStyles.dateText,
              isPast && dateBarStyles.pastText,
              isFuture && dateBarStyles.futureText,
            ]}
          >
            {formatDateBar(currentPickerDate).toUpperCase()}
          </Text>
          <Ionicons
            name={showDatePicker ? "chevron-up" : "chevron-down"}
            size={12}
            color={iconColor}
          />
        </Pressable>
      </View>

      <TopArea />
      <View
        style={[
          styles.numberPadContainer,
          showDatePicker &&
            Platform.OS === "ios" && {
              height: 0,
              opacity: 0,
              overflow: "hidden",
            },
        ]}
      >
        <NumberPad actionDone={handleAddTransaction} defaultInput={amount} />
      </View>

      {showDatePicker && (
        <View
          style={Platform.OS === "ios" && globalStyles.embeddedPickerContainer}
        >
          <DateTimePicker
            value={currentPickerDate}
            mode="date"
            display={Platform.OS === "ios" ? "inline" : "default"}
            onChange={onDateChange}
            accentColor="#64748b"
          />
          {Platform.OS === "ios" && (
            <Pressable
              style={globalStyles.closePickerButton}
              onPress={() => setShowDatePicker(false)}
            >
              <Text style={globalStyles.closePickerText}>Close Calendar</Text>
            </Pressable>
          )}
        </View>
      )}
    </BottomSheetView>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: "#FFFFFF",
    borderRadius: 35,
  },
  indicator: {
    backgroundColor: "#E2E8F0",
    width: 40,
  },
  content: {
    paddingHorizontal: 16,
    alignItems: "center",
  },
  numberPadContainer: {
    width: "100%",
    marginTop: 10,
  },
});

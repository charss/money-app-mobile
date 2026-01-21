import { globalStyles } from "@/assets/styles/globalStyles";
import { NewTransaction } from "@/db/schema";
import { formatDateBar, formatDateRange } from "@/helper/dateUtil";
import useTransactionStore from "@/helper/store/useTransactionStore";
import useDatabase from "@/hooks/useDatabase";
import {
  newTransaction,
  updateTransaction,
} from "@/services/TransactionServices";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import ActionSheet from "react-native-actions-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import TopArea from "../NewTransaction/TopArea";
import NumberPad from "../NumberPad";

export default function NewTransactionSheet() {
  const insets = useSafeAreaInsets();
  const db = useDatabase();
  const [showDatePicker, setShowDatePicker] = useState(false);

  const {
    account,
    category,
    amount,
    transactionDate,
    setTransactionDate,
    id,
    type,
  } = useTransactionStore();

  const currentPickerDate = transactionDate
    ? new Date(transactionDate)
    : new Date();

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
    };

    if (type === "edit") {
      await updateTransaction(db, id!, toAdd);
    } else {
      await newTransaction(db, toAdd, account?.balance!);
    }
  };

  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === "android" || event.type === "dismissed")
      setShowDatePicker(false);

    if (event.type === "set" && selectedDate) {
      const now = new Date();
      const isToday = selectedDate.toDateString() === now.toDateString();

      if (isToday) setTransactionDate(now.toISOString());
      else setTransactionDate(formatDateRange(selectedDate, "start"));
      setShowDatePicker(false);
    }
  };

  return (
    <ActionSheet
      id="new-transaction-sheet"
      containerStyle={styles.actionContainer}
      gestureEnabled={true}
      indicatorStyle={{ backgroundColor: "#e2e8f0", width: 40 }}
    >
      <View style={[styles.content, { paddingBottom: insets.bottom + 10 }]}>
        <TopArea />

        <View style={globalStyles.dateRow}>
          <Pressable
            style={globalStyles.inlineDateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar" size={12} color="#64748b" />
            <Text style={globalStyles.inlineDateText}>
              {formatDateBar(currentPickerDate)}
            </Text>
            <Ionicons name="chevron-down" size={12} color="#64748b" />
          </Pressable>
        </View>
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
          <NumberPad
            actionDone={handleAddTransaction}
            inputTitle={category?.name || "Transaction"}
            defaultInput={amount}
          />
        </View>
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
    </ActionSheet>
  );
}

const styles = StyleSheet.create({
  actionContainer: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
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

import { globalStyles } from "@/assets/styles/globalStyles";
import { NewTransaction } from "@/db/schema";
import { formatDateBar, prepareTransactionDate } from "@/helper/dateUtil";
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
import { DateTemporalStatus, useDateStore } from "@/helper/store/useDateStore";
import { isAfter, isSameDay, startOfDay } from "date-fns";
import { dateBarStyles } from "@/assets/styles/dateBarStyles";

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
  const { dateStatus } = useDateStore();

  const currentPickerDate = transactionDate
    ? new Date(transactionDate)
    : new Date();

  const today = startOfDay(new Date());
  const selected = startOfDay(currentPickerDate);

  let temporalStatus = DateTemporalStatus.PRESENT;
  if (isSameDay(selected, today)) {
    temporalStatus = DateTemporalStatus.PRESENT;
  } else if (isAfter(selected, today)) {
    temporalStatus = DateTemporalStatus.FUTURE;
  } else {
    temporalStatus = DateTemporalStatus.PAST;
  }

  const isPast = temporalStatus === DateTemporalStatus.PAST;
  const isFuture = temporalStatus === DateTemporalStatus.FUTURE;

  const pillStyle = [
    globalStyles.inlineDateButton,
    isPast && dateBarStyles.pastPill,
    isFuture && dateBarStyles.futurePill,
  ];

  const textStyle = [
    globalStyles.inlineDateText,
    isPast && dateBarStyles.pastText,
    isFuture && dateBarStyles.futureText,
  ];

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
      const dateToStore = prepareTransactionDate(dateStatus, selectedDate);

      setTransactionDate(dateToStore);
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
          <Pressable style={pillStyle} onPress={() => setShowDatePicker(true)}>
            <Ionicons name="calendar" size={12} color={iconColor} />
            <Text style={textStyle}>{formatDateBar(currentPickerDate)}</Text>
            <Ionicons name="chevron-down" size={12} color={iconColor} />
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

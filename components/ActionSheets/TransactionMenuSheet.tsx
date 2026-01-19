import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { formatAmount, toTitleCase } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import {
  deleteTransaction,
  updateTransaction,
} from "@/services/TransactionServices";
import { Calendar, Trash2 } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ActionSheet, {
  SheetManager,
  SheetProps,
} from "react-native-actions-sheet";
import TopArea from "../NewTransaction/TopArea";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useEffect, useState } from "react";

export default function TransactionMenuSheet(
  props: SheetProps<"transaction-menu-sheet">,
) {
  const insets = useSafeAreaInsets();
  const db = useDatabase();
  const { description, transactionDate, setType, setTransactionDate } =
    useTransactionStore();

  const [showDatePicker, setShowDatePicker] = useState(false);
  const isAdjustment = props.payload?.type === "system";

  useEffect(() => {
    setType("edit");
  }, []);

  const onDateChange = async (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    setShowDatePicker(false);

    if (event.type === "set" && selectedDate && props.payload?.id) {
      const isoDate = selectedDate.toISOString();

      setTransactionDate(isoDate);

      await updateTransaction(db, props.payload.id, {
        transaction_date: isoDate,
      }).then(() => {
        SheetManager.hide("transaction-menu-sheet");
      });
    }
  };

  return (
    <ActionSheet
      containerStyle={[
        styles.actionContainer,
        { paddingBottom: insets.bottom },
      ]}
      gestureEnabled={true}
    >
      <View
        pointerEvents={isAdjustment ? "none" : "auto"}
        style={isAdjustment && { opacity: 0.7 }}
      >
        <TopArea isMenu={true} />
      </View>

      <Pressable
        disabled={isAdjustment}
        style={styles.amountArea}
        onPress={() => {
          SheetManager.hide("transaction-menu-sheet");
          setTimeout(() => {
            SheetManager.show("new-transaction-sheet");
          }, 190);
        }}
      >
        <Text style={styles.typeLabel}>
          {toTitleCase(props.payload?.type!)}
        </Text>
        <Text
          style={[styles.amountText, isAdjustment && styles.disabledText]}
          numberOfLines={1}
          ellipsizeMode="head"
        >
          {formatAmount(props.payload!.amount)}
        </Text>

        <Pressable
          disabled={isAdjustment}
          onPress={() => {
            SheetManager.hide("transaction-menu-sheet");

            setTimeout(() => {
              useTransactionStore.getState().triggerFocus();
              SheetManager.show("new-transaction-sheet");
            }, 200);
          }}
          style={styles.descriptionWrapper}
        >
          <Text
            style={[
              styles.descriptionBase,
              !description && styles.placeholderColor,
              isAdjustment && styles.disabledSubText,
            ]}
            numberOfLines={2}
          >
            {isAdjustment
              ? `System Correction: ${description}`
              : description || "Add description..."}
          </Text>
        </Pressable>
      </Pressable>

      <View style={styles.separator} />

      <View style={styles.container}>
        <Pressable
          disabled={isAdjustment}
          style={[styles.iconButton, isAdjustment && styles.disabledIcon]}
          onPress={() => setShowDatePicker(true)}
        >
          <Calendar color={isAdjustment ? "#CBD5E1" : "#1E293B"} />
          <Text style={isAdjustment && styles.disabledSubText}>Date</Text>
        </Pressable>
        <Pressable
          style={styles.iconButton}
          onPress={() => {
            deleteTransaction(
              db,
              props.payload?.id!,
              props.payload?.type!,
              props.payload?.accountId!,
              props.payload?.amount!,
              props.payload?.categoryId!,
            );
            SheetManager.hide("transaction-menu-sheet");
          }}
        >
          <Trash2 color="#EF4444" />
          <Text style={{ color: "#EF4444" }}>Delete</Text>
        </Pressable>
      </View>
      {showDatePicker && (
        <DateTimePicker
          value={transactionDate ? new Date(transactionDate) : new Date()}
          mode="date"
          display="default"
          onChange={onDateChange}
        />
      )}
    </ActionSheet>
  );
}
const styles = StyleSheet.create({
  actionContainer: {
    minHeight: 300,
    maxHeight: "85%",
    backgroundColor: "white",
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingHorizontal: 16,
  },

  container: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    padding: 20,
  },
  amountArea: {
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
  },
  amountText: {
    fontSize: 40,
    fontWeight: "700",
    marginBottom: 10,
    color: "#1E293B",
    textAlign: "center",
  },
  iconButton: {
    width: "auto",
    alignItems: "center",
    padding: 10,
  },
  separator: {
    height: 1.5,
    backgroundColor: "#aaaaaaff",
    marginVertical: 10,
    width: "92%",
    margin: "auto",
  },
  descriptionWrapper: {
    paddingHorizontal: 30,
    marginTop: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  descriptionBase: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 20,
  },
  placeholderColor: {
    color: "#94A3B8",
  },
  typeLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  disabledText: {
    color: "#94A3B8",
  },
  disabledSubText: {
    color: "#CBD5E1",
    fontStyle: "normal",
  },
  disabledIcon: {
    opacity: 0.4,
  },
});

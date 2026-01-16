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
  props: SheetProps<"transaction-menu-sheet">
) {
  const insets = useSafeAreaInsets();
  const db = useDatabase();
  const { description, transactionDate, setType, setTransactionDate } =
    useTransactionStore();

  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    setType("edit");
  }, []);

  const onDateChange = async (
    event: DateTimePickerEvent,
    selectedDate?: Date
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
      <TopArea isMenu={true} />

      <Pressable
        style={styles.amountArea}
        onPress={() => {
          SheetManager.hide("transaction-menu-sheet");
          setTimeout(() => {
            SheetManager.show("new-transaction-sheet");
          }, 190);
        }}
      >
        <Text>{toTitleCase(props.payload?.type!)}</Text>
        <Text style={styles.amountText} numberOfLines={1} ellipsizeMode="head">
          {formatAmount(props.payload!.amount)}
        </Text>

        <Pressable
          onPress={() => {
            SheetManager.hide("transaction-menu-sheet");

            setTimeout(() => {
              useTransactionStore.getState().triggerFocus();
              SheetManager.show("new-transaction-sheet");
            }, 200);
          }}
        >
          <Text
            style={[
              styles.descriptionBase,
              !description && styles.placeholderColor,
            ]}
            numberOfLines={1}
          >
            {description || "Add description..."}
          </Text>
        </Pressable>
      </Pressable>

      <View style={styles.separator} />

      <View style={styles.container}>
        <Pressable
          style={styles.iconButton}
          onPress={() => {
            setShowDatePicker(true);
          }}
        >
          <Calendar />
          <Text>Date</Text>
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
              props.payload?.categoryId!
            );
            SheetManager.hide("transaction-menu-sheet");
          }}
        >
          <Trash2 />
          <Text>Delete</Text>
        </Pressable>
        {/* <Pressable
          style={styles.iconButton}
          onPress={() => {
            SheetManager.hide("transaction-menu-sheet");
          }}
        >
          <ReceiptText />
          <Text>Transactions</Text>
        </Pressable> */}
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
    // borderWidth: 2,
  },
  amountText: {
    wordWrap: "ellipsis",
    fontSize: 40,
    fontWeight: "500",
  },
  iconButton: {
    width: "auto",
    alignItems: "center",
    padding: 10,
  },
  separator: {
    height: 1.5, // thin horizontal line
    backgroundColor: "#aaaaaaff", // light gray color
    marginVertical: 10, // space above and below
    width: "92%", // full width of parent
    margin: "auto",
  },
  descriptionBase: {
    fontSize: 13,
    color: "#4B5563",
    marginTop: 1,
    fontStyle: "italic",
  },
  placeholderColor: {
    color: "#aaaaaa",
  },
});

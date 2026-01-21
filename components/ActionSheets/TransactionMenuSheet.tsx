import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { formatAmount, toTitleCase } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import {
  deleteTransaction,
  updateTransaction,
} from "@/services/TransactionServices";
import { Trash2 } from "lucide-react-native";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import ActionSheet, {
  SheetManager,
  SheetProps,
} from "react-native-actions-sheet";
import TopArea from "../NewTransaction/TopArea";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { formatDateBar, formatDateRange } from "@/helper/dateUtil";
import { globalStyles } from "@/assets/styles/globalStyles";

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

      if (
        Platform.OS === "android" &&
        event.type === "set" &&
        props.payload?.id
      ) {
        handleConfirm(dateToStore);
      }
    }
  };

  const handleConfirm = async (dateOverride?: string) => {
    if (!props.payload?.id) return;

    const dateToSave = dateOverride || transactionDate;

    await updateTransaction(db, props.payload.id, {
      transaction_date: dateToSave,
    }).then(() => {
      SheetManager.hide("transaction-menu-sheet");
    });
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

      <View
        pointerEvents={isAdjustment ? "none" : "auto"}
        style={[globalStyles.dateRow, isAdjustment && { opacity: 0.6 }]}
      >
        <Pressable
          style={globalStyles.inlineDateButton}
          onPress={() => setShowDatePicker(true)}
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

      {!(showDatePicker && Platform.OS === "ios") && (
        <View>
          <View style={styles.separator} />

          <View style={styles.container}>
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
              <Ionicons name="trash" size={25} color="#EF4444" />
              <Text style={{ color: "#EF4444" }}>Delete</Text>
            </Pressable>
          </View>
        </View>
      )}

      {showDatePicker && (
        <View
          style={Platform.OS === "ios" && globalStyles.embeddedPickerContainer}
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
                style={[styles.buttonBase, { backgroundColor: "transparent" }]}
                onPress={() => setShowDatePicker(false)}
              >
                <Text style={{ color: "#94A3B8", fontWeight: "600" }}>
                  Close Calendar
                </Text>
              </Pressable>

              <View style={{ width: 12 }} />

              <Pressable
                style={[styles.buttonBase, styles.primaryButton]} // Use a solid Blue or Dark Slate here
                onPress={() => handleConfirm()}
              >
                <Text style={styles.primaryButtonText}>Confirm Update</Text>
              </Pressable>
            </View>
          )}
        </View>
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

import { useAccountStore } from "@/helper/store/useAccountStore";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { parseISO, startOfDay } from "date-fns";
import { useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function DatePicker() {
  const insets = useSafeAreaInsets();
  const { account, updateField } = useAccountStore();
  const { closeSheet } = useBottomSheetStore();

  const [tempDate, setTempDate] = useState<Date>(
    account.target_date ? parseISO(account.target_date) : new Date()
  );

  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (selectedDate) setTempDate(selectedDate);
  };

  const handleConfirm = () => {
    updateField("target_date", tempDate.toISOString());
    closeSheet();
  };

  return (
    <BottomSheetView
      style={[styles.content, { paddingBottom: insets.bottom + 16 }]}
    >
      <View style={styles.header}>
        <Text style={styles.headerText}>
          {account.account_type === "savings" ? "Target Date" : "Due Date"}
        </Text>
      </View>

      <View style={styles.container}>
        <View style={styles.pickerContainer}>
          <DateTimePicker
            value={tempDate}
            mode="date"
            display="inline"
            minimumDate={startOfDay(new Date())}
            onChange={onDateChange}
            accentColor="#007AFF"
            themeVariant="light"
            style={{ width: "100%", height: 340 }}
          />
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.confirmButton} 
          onPress={handleConfirm}
          activeOpacity={0.8}
        >
          <Text style={styles.confirmButtonText}>Confirm Selection</Text>
        </TouchableOpacity>
      </View>
    </BottomSheetView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
  },
  header: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E2E8F0",
  },
  headerText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
  },
  container: {
    width: "100%",
    paddingVertical: 10,
  },
  pickerContainer: {
    width: "100%",
    alignItems: "center",
  },
  footer: {
    width: "100%",
    marginTop: 10,
  },
  confirmButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },
});
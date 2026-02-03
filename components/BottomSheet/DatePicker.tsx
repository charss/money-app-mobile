import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { format, parseISO } from "date-fns";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function DatePicker() {
  const insets = useSafeAreaInsets();
  const { payload, closeSheet } = useBottomSheetStore();
  const [tempDate, setTempDate] = useState<Date | null>(null);

  const isDatePicker = payload.type === "DATE_PICKER";
  const sheetData = isDatePicker ? payload.data : null;

  useEffect(() => {
    if (sheetData?.initialDate) {
      setTempDate(parseISO(sheetData.initialDate));
    }
  }, [sheetData?.initialDate]);

  if (!isDatePicker || !sheetData || !tempDate) return null;

  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (selectedDate) setTempDate(selectedDate);
  };

  const handleConfirm = () => {
    if (!tempDate) return;
    sheetData.onConfirm(format(tempDate, "yyyy-MM-dd"));
    closeSheet();
  };

  return (
    <BottomSheetView
      style={[styles.content, { paddingBottom: insets.bottom + 16 }]}
    >
      <View style={styles.header}>
        <Text style={styles.headerText}>{sheetData.title}</Text>
      </View>

      <View style={styles.container}>
        <View style={styles.pickerContainer}>
          <DateTimePicker
            value={tempDate}
            mode="date"
            display="inline"
            // minimumDate={startOfDay(new Date())}
            onChange={onDateChange}
            accentColor="#007AFF"
            themeVariant="light"
            style={styles.iosPicker}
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
    alignItems: "stretch",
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
    minHeight: 340,
    justifyContent: "center",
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
  iosPicker: {
    width: 330,
    height: 340,
    marginTop: 10,
  },
});

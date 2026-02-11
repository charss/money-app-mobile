import { accountStyles as styles } from "@/assets/styles/accountStyles";
import { globalStyles } from "@/assets/styles/globalStyles";
import { NewBudgetPlan } from "@/db/schema";
import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import useDatabase from "@/hooks/useDatabase";
import { createBudgetPlan } from "@/services/BudgetService";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Pressable,
  Text,
  View,
  TextInput,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { ChevronRight } from "lucide-react-native";
import { parseISO, format as dateFnsFormat } from "date-fns";
import { useSheetActions } from "@/hooks/useSheetAction";
import { formatDateToLocalISO, parseLocalISOTime } from "@/helper/dateUtil";

export default function NewBudgetModal() {
  const db = useDatabase();
  const { setSelectedPlanId, triggerUpdate } = useDateBudgetStore();
  const { openDatePicker } = useSheetActions();

  const [plan, setPlan] = useState({
    name: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
  });

  const handleDatePress = (field: "startDate" | "endDate") => {
    const title = field === "startDate" ? "Start Date" : "End Date";

    if (Platform.OS === "ios") {
      openDatePicker({
        title: title,
        initialDate: plan[field],
        onConfirm: (dateString: string) => {
          const cleanDate = dateString.split("T")[0];
          setPlan((prev) => ({ ...prev, [field]: cleanDate }));
        },
      });
    } else {
      DateTimePickerAndroid.open({
        value: parseLocalISOTime(plan[field]),
        onChange: (event, selectedDate) => {
          if (event.type === "set" && selectedDate) {
            const cleanDate = formatDateToLocalISO(selectedDate);
            setPlan((prev) => ({ ...prev, [field]: cleanDate }));
          }
        },
        mode: "date",
      });
    }
  };

  const handleAddPlan = async () => {
    if (!plan.name || !plan.startDate || !plan.endDate) {
      Alert.alert("Error", "Please provide a name and date range.");
      return;
    }

    if (new Date(plan.endDate) < new Date(plan.startDate)) {
      Alert.alert(
        "Invalid Dates",
        "The end date cannot be earlier than the start date.",
      );
      return;
    }

    const toAdd: NewBudgetPlan = {
      name: plan.name,
      startDate: plan.startDate,
      endDate: plan.endDate,
      isActive: false,
    };

    try {
      const result = await createBudgetPlan(db, toAdd);
      setSelectedPlanId(result.id);
      triggerUpdate();
      router.back();
    } catch (error) {
      Alert.alert("Error", "Could not save budget plan.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={globalStyles.header}>
        <Pressable style={globalStyles.textBtn} onPress={() => router.back()}>
          <Text style={globalStyles.cancelText}>Cancel</Text>
        </Pressable>

        <Text style={globalStyles.headerTitle}>New Plan</Text>

        <Pressable
          disabled={!plan.name}
          onPress={handleAddPlan}
          style={({ pressed }) => [
            globalStyles.doneBtn,
            !plan.name && globalStyles.disabledBtn,
            pressed && plan.name && globalStyles.donePressed,
          ]}
        >
          <Text
            style={[
              globalStyles.doneText,
              !plan.name && globalStyles.doneTextDisabled,
            ]}
          >
            Done
          </Text>
        </Pressable>
      </View>

      <View style={globalStyles.section}>
        <Text style={globalStyles.inputLabel}>PLAN NAME</Text>
        <TextInput
          style={globalStyles.nameInput}
          onChangeText={(text) => setPlan((prev) => ({ ...prev, name: text }))}
          value={plan.name}
          placeholder="e.g. Monthly Budget"
          placeholderTextColor="#94a3b8"
        />

        <View style={{ marginTop: 20 }}>
          <Text style={globalStyles.inputLabel}>START DATE</Text>
          <Pressable
            onPress={() => handleDatePress("startDate")}
            style={globalStyles.selectableRow}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons
                name="calendar-outline"
                size={18}
                color="#64748B"
                style={{ marginRight: 10 }}
              />
              <Text style={styles.infoText}>
                {dateFnsFormat(parseISO(plan.startDate), "MMM do, yyyy")}
              </Text>
            </View>
            <ChevronRight size={18} color="#CBD5E1" />
          </Pressable>
        </View>

        <View style={{ marginTop: 20 }}>
          <Text style={globalStyles.inputLabel}>END DATE</Text>
          <Pressable
            onPress={() => handleDatePress("endDate")}
            style={globalStyles.selectableRow}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons
                name="calendar-outline"
                size={18}
                color="#64748B"
                style={{ marginRight: 10 }}
              />
              <Text style={styles.infoText}>
                {dateFnsFormat(parseISO(plan.endDate), "MMM do, yyyy")}
              </Text>
            </View>
            <ChevronRight size={18} color="#CBD5E1" />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

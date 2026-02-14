import React from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  Platform,
  StyleSheet,
  Switch,
} from "react-native";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { ChevronRight, X } from "lucide-react-native";
import { parseISO, format as dateFnsFormat } from "date-fns";

import { accountStyles as styles } from "@/assets/styles/accountStyles";
import { globalStyles } from "@/assets/styles/globalStyles";
import { useAccountStore } from "@/helper/store/useAccountStore";
import { toTitleCase } from "@/helper/textUtil";
import { useSheetActions } from "@/hooks/useSheetAction";
import { AccountRow, AccountType } from "@/types/AccountTypes";
import { formatDateToLocalISO, parseLocalISOTime } from "@/helper/dateUtil";

const ACCOUNT_FIELDS: Record<
  AccountType,
  { label: string; key: keyof AccountRow; inputTitle?: string }[]
> = {
  regular: [
    { label: "ACCOUNT BALANCE", key: "balance", inputTitle: "Account Balance" },
    { label: "CREDIT LIMIT", key: "credit_limit", inputTitle: "Credit Limit" },
  ],
  savings: [
    { label: "ACCOUNT BALANCE", key: "balance", inputTitle: "Account Balance" },
    { label: "GOAL", key: "goal", inputTitle: "Goal" },
  ],
  debt: [
    { label: "I AM OWED", key: "owed", inputTitle: "I am owed" },
    { label: "TOTAL DEBT", key: "total_debt", inputTitle: "Total Debt" },
  ],
};

export function AccountForm({ mode = "create" }: { mode?: "edit" | "create" }) {
  const { account, updateField } = useAccountStore();
  const { openAccountTypeDrawer, openNumpad, openDatePicker } =
    useSheetActions();
  const isEdit = mode === "edit";

  const handleDatePress = () => {
    if (Platform.OS === "ios") {
      openDatePicker({
        title:
          account.account_type === AccountType.savings
            ? "Target Date"
            : "Due Date",
        initialDate: account.target_date || new Date().toISOString(),
        onConfirm: (dateString: string) => {
          const cleanDate = dateString.split("T")[0];
          updateField("target_date", cleanDate);
        },
      });
    } else {
      DateTimePickerAndroid.open({
        value: account.target_date
          ? parseLocalISOTime(account.target_date)
          : new Date(),
        onChange: (event, selectedDate) => {
          if (event.type === "set" && selectedDate) {
            const cleanDate = formatDateToLocalISO(selectedDate);
            updateField("target_date", cleanDate);
          }
        },
        mode: "date",
      });
    }
  };

  const fields = ACCOUNT_FIELDS[account.account_type] || [];

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={globalStyles.container} bounces={false}>
        <View style={globalStyles.section}>
          <Text style={globalStyles.inputLabel}>ACCOUNT NAME</Text>
          <TextInput
            style={globalStyles.nameInput}
            onChangeText={(text) => updateField("name", text)}
            value={account.name}
            placeholder="e.g. Bank Account"
            placeholderTextColor="#94a3b8"
          />
        </View>

        <View style={globalStyles.section}>
          <Text style={globalStyles.inputLabel}>TYPE</Text>
          <Pressable
            disabled={isEdit}
            onPress={openAccountTypeDrawer}
            style={globalStyles.selectableRow}
          >
            <Text
              style={[
                globalStyles.typeText,
                isEdit && globalStyles.textDisabled,
              ]}
            >
              {toTitleCase(account.account_type)}
            </Text>
            {!isEdit && <ChevronRight size={20} color="#CBD5E1" />}
          </Pressable>
        </View>

        <View style={styles.separator} />

        <View style={globalStyles.section}>
          <Text style={styles.addtlInfoLabel}>Additional Info</Text>

          {fields.map(({ label, key, inputTitle }) => (
            <View key={key as string} style={styles.infoFieldWrapper}>
              <Text style={globalStyles.inputLabel}>{label}</Text>
              <Pressable
                onPress={() =>
                  inputTitle &&
                  openNumpad({
                    inputTitle,
                    defaultValue: (account[key] as number) || 0,
                    onSubmit: (val: number) => updateField(key, val),
                  })
                }
                style={globalStyles.selectableRow}
              >
                <Text style={styles.infoText}>{account[key]}</Text>
                <ChevronRight size={18} color="#CBD5E1" />
              </Pressable>
            </View>
          ))}

          {(account.account_type === AccountType.savings ||
            account.account_type === AccountType.debt) && (
            <View style={styles.infoFieldWrapper}>
              <Text style={globalStyles.inputLabel}>
                {account.account_type === AccountType.savings
                  ? "TARGET DATE"
                  : "DUE DATE"}
              </Text>

              <Pressable
                onPress={handleDatePress}
                style={({ pressed }) => [
                  globalStyles.selectableRow,
                  pressed && { backgroundColor: "#F8FAFC" },
                  localStyles.dateInputContainer,
                ]}
              >
                <View style={localStyles.leftContent}>
                  <Ionicons
                    name="calendar-outline"
                    size={18}
                    color="#64748B"
                    style={{ marginRight: 10 }}
                  />
                  <Text
                    style={[
                      styles.infoText,
                      !account.target_date && { color: "#94a3b8" },
                    ]}
                  >
                    {account.target_date
                      ? dateFnsFormat(
                          parseISO(account.target_date),
                          "MMM do, yyyy",
                        )
                      : "Select Date"}
                  </Text>
                </View>

                {account.target_date ? (
                  <Pressable
                    onPress={() => updateField("target_date", null)}
                    hitSlop={15}
                    style={({ pressed }) => [
                      localStyles.resetCircle,
                      pressed && { backgroundColor: "#FEE2E2" },
                    ]}
                  >
                    <X size={14} color="#EF4444" strokeWidth={2.5} />
                  </Pressable>
                ) : (
                  <ChevronRight size={18} color="#CBD5E1" />
                )}
              </Pressable>
            </View>
          )}
          {isEdit && (
            <View style={[globalStyles.selectableRow]}>
              <View style={{ flex: 1 }}>
                <Text style={globalStyles.archiveText}>ARCHIVE ACCOUNT</Text>
              </View>
              <Switch
                trackColor={{ false: "#CBD5E1", true: "#10B981" }}
                thumbColor={Platform.OS === "ios" ? undefined : "#FFFFFF"}
                ios_backgroundColor="#CBD5E1"
                onValueChange={(value) => updateField("is_archive", value)}
                value={account.is_archive}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const localStyles = StyleSheet.create({
  dateInputContainer: {
    minHeight: 56,
    justifyContent: "space-between",
  },
  leftContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  resetCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#FEF2F2",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FEE2E2",
  },
});

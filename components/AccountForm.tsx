import { accountStyles as styles } from "@/assets/styles/accountStyles";
import { globalStyles } from "@/assets/styles/globalStyles";
import { useAccountStore } from "@/helper/store/useAccountStore";
import { toTitleCase } from "@/helper/textUtil";
import { useSheetActions } from "@/hooks/useSheetAction";
import { AccountRow, AccountType } from "@/types/AccountTypes";
import { Ionicons } from "@expo/vector-icons";
import { parseISO, format } from "date-fns";
import { ChevronRight, X } from "lucide-react-native";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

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

  const fields = ACCOUNT_FIELDS[account.account_type] || [];

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={styles.container} bounces={false}>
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
                onPress={openDatePicker}
                style={({ pressed }) => [
                  globalStyles.selectableRow,
                  pressed && { backgroundColor: "#F8FAFC" },
                  styles.dateInputContainer,
                ]}
              >
                <View style={styles.leftContent}>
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
                      ? format(parseISO(account.target_date), "MMM do, yyyy")
                      : "Select Date"}
                  </Text>
                </View>

                {account.target_date ? (
                  <Pressable
                    onPress={() => updateField("target_date", null)}
                    hitSlop={15}
                    style={({ pressed }) => [
                      styles.resetCircle,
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
        </View>
      </ScrollView>
    </View>
  );
}

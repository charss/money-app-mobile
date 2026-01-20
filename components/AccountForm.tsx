import React from "react";
import { View, Text, TextInput, Pressable, ScrollView } from "react-native";
import { SheetManager } from "react-native-actions-sheet";
import { useAccountStore } from "@/helper/store/useAccountStore";
import { toTitleCase } from "@/helper/textUtil";
import { AccountType, AccountRow } from "@/types/AccountTypes";
import { accountStyles as styles } from "@/assets/styles/accountStyles";
import { ChevronRight } from "lucide-react-native";
import { globalStyles } from "@/assets/styles/globalStyles";

const ACCOUNT_FIELDS: Record<
  AccountType,
  { label: string; key: keyof AccountRow; inputTitle?: string }[]
> = {
  regular: [
    { label: "Account Balance", key: "balance", inputTitle: "Account Balance" },
    { label: "Credit Limit", key: "credit_limit", inputTitle: "Credit Limit" },
  ],
  savings: [
    { label: "Account Balance", key: "balance", inputTitle: "Account Balance" },
    { label: "Goal", key: "goal", inputTitle: "Goal" },
  ],
  debt: [
    { label: "I am owed", key: "owed", inputTitle: "I am owed" },
    { label: "Total Debt", key: "total_debt", inputTitle: "Total Debt" },
  ],
};

interface AccountFormProps {
  mode: "edit" | "create";
}

export function AccountForm({ mode }: AccountFormProps) {
  const { account, updateField } = useAccountStore();
  const isEdit = mode === "edit";

  const handleOpenNumpad = (key: keyof AccountRow, inputTitle?: string) => {
    if (!inputTitle) return;
    SheetManager.show("numpad-sheet", {
      payload: {
        inputTitle,
        defaultValue: (account[key as keyof typeof account] as number) || 0,
        onSubmit: (newValue: number) => updateField(key, newValue),
      },
    });
  };

  const fields = ACCOUNT_FIELDS[account.account_type] || [];

  return (
    <ScrollView style={styles.container} bounces={false}>
      <View style={globalStyles.section}>
        <Text style={globalStyles.inputLabel}>Account Name</Text>
        <TextInput
          style={globalStyles.nameInput}
          onChangeText={(text) => updateField("name", text)}
          value={account.name}
          placeholder="e.g. Bank Account"
          placeholderTextColor="#94a3b8"
        />
      </View>

      <View style={globalStyles.section}>
        <Text style={globalStyles.inputLabel}>Type</Text>
        <Pressable
          disabled={isEdit}
          onPress={() => SheetManager.show("account-type-drawer-sheet")}
          style={({ pressed }) => [
            globalStyles.selectableRow,
            pressed && { backgroundColor: "#F8FAFC" },
            isEdit && { opacity: 0.7 }
          ]}
        >
          <Text style={[globalStyles.typeText, isEdit && globalStyles.textDisabled]}>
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
                onPress={() => handleOpenNumpad(key, inputTitle)}
                style={({ pressed }) => [
                    globalStyles.selectableRow,
                    pressed && { backgroundColor: "#F8FAFC" },
                ]}
              >
                <Text style={styles.infoText}>{account[key]}</Text>
                <ChevronRight size={18} color="#CBD5E1" />
              </Pressable>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
import React from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { SheetManager } from "react-native-actions-sheet";
import { useAccountStore } from "@/helper/store/useAccountStore";
import { toTitleCase } from "@/helper/textUtil";
import { AccountType, AccountRow } from "@/types/AccountTypes";
import { accountStyles as styles } from "@/assets/styles/accountStyles";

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
    if (!inputTitle || isEdit) return;
    SheetManager.show("numpad-sheet", {
      payload: {
        inputTitle,
        onSubmit: (newValue: number) => updateField(key, newValue),
      },
    });
  };

  const fields = ACCOUNT_FIELDS[account.account_type] || [];

  return (
    <View style={styles.container}>
      <View style={styles.mainInfoDiv}>
        <TextInput
          style={styles.accountName}
          onChangeText={(text) => updateField("name", text)}
          value={account.name}
          placeholder="Name*"
          placeholderTextColor="#999"
        />

        <Pressable
          disabled={isEdit}
          onPress={() => SheetManager.show("account-type-drawer-sheet")}
          style={[styles.typeDiv, isEdit && { opacity: 0.7 }]}
        >
          <Text style={[styles.inputTitle, isEdit && styles.textDisabled]}>
            Account Type
          </Text>
          <Text style={[styles.typeText, isEdit && styles.textDisabled]}>
            {toTitleCase(account.account_type)}
          </Text>
        </Pressable>
      </View>

      <View style={styles.separator} />

      <View style={styles.addtlInfoDiv}>
        <Text style={styles.addtlInfo}>Additional Info</Text>
        <View style={styles.infoDiv}>
          {fields.map(({ label, key, inputTitle }) => (
            <Pressable
              key={key as string}
              disabled={isEdit}
              onPress={() => handleOpenNumpad(key, inputTitle)}
              style={isEdit && { opacity: 0.7 }}
            >
              <Text style={[styles.inputTitle, isEdit && styles.textDisabled]}>
                {label}
              </Text>
              <Text style={[styles.infoText, isEdit && styles.textDisabled]}>
                {account[key]}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

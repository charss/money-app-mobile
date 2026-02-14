import { accountStyles as styles } from "@/assets/styles/accountStyles";
import { globalStyles } from "@/assets/styles/globalStyles";
import { AccountForm } from "@/components/Forms/AccountForm";
import { NewAccount } from "@/db/schema";
import { useAccountStore } from "@/helper/store/useAccountStore";
import useDatabase from "@/hooks/useDatabase";
import { updateAccount } from "@/services/AccountService";
import { router } from "expo-router";
import { Alert, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditAccountModal() {
  const { account, reset } = useAccountStore();
  const db = useDatabase();

  const handleUpdateAccount = async () => {
    if (!account.name || !account.account_type) {
      let missing = "";
      if (!account.name && !account.account_type) missing = "name and type";
      else if (!account.name) missing = "name";
      else if (!account.account_type) missing = "type";

      Alert.alert("Error", `Invalid account. Missing ${missing}.`);
      return;
    }

    const toEdit: NewAccount = {
      name: account.name,
      account_type: account.account_type,
      balance: account.balance,
      credit_limit: account.credit_limit,
      owed: account.owed,
      total_debt: account.total_debt,
      goal: account.goal,
      is_fave_account: account.is_fave_account,
      target_date: account.target_date,
      is_archive: account.is_archive,
    };

    try {
      await updateAccount(db, account.id, toEdit);
      reset();
      router.back();
    } catch {
      Alert.alert("Error", "The update failed. Please try again.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={globalStyles.header}>
        <Pressable
          style={globalStyles.textBtn}
          onPress={() => {
            reset();
            router.back();
          }}
        >
          <Text style={globalStyles.cancelText}>Cancel</Text>
        </Pressable>
        <Text style={globalStyles.headerTitle}>Edit Account</Text>

        <Pressable
          disabled={!account.name}
          onPress={handleUpdateAccount}
          style={({ pressed }) => [
            globalStyles.doneBtn,
            !account.name && globalStyles.disabledBtn,
            pressed && account.name && globalStyles.donePressed,
          ]}
        >
          <Text
            style={[
              globalStyles.doneText,
              !account.name && globalStyles.doneTextDisabled,
            ]}
          >
            Update
          </Text>
        </Pressable>
      </View>

      <AccountForm mode="edit" />
    </SafeAreaView>
  );
}

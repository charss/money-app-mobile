import { accountStyles as styles } from "@/assets/styles/accountStyles";
import { AccountForm } from "@/components/AccountForm";
import { NewAccount } from "@/db/schema";
import { useAccountStore } from "@/helper/store/useAccountStore";
import useDatabase from "@/hooks/useDatabase";
import { newAccount } from "@/services/AccountService";
import { router } from "expo-router";
import {
  Alert,
  Pressable,
  Text,
  View
} from "react-native";
import {
  SafeAreaView
} from "react-native-safe-area-context";

export default function NewAccountModal() {
  const { account, reset } = useAccountStore();
  const db = useDatabase();

  const handleAddAccount = async () => {
    if (!account.name || !account.account_type) {
      let missing = "";
      if (!account.name && !account.account_type) missing = "name and type";
      else if (!account.name) missing = "name";
      else if (!account.account_type) missing = "type";

      Alert.alert("Error", `Invalid account. Missing ${missing}.`);
      return;
    }

    const toAdd: NewAccount = {
      name: account.name,
      account_type: account.account_type,
      balance: account.balance,
      credit_limit: account.credit_limit,
      owed: account.owed,
      total_debt: account.total_debt,
      goal: account.goal,
      is_fave_account: account.is_fave_account,
    };

    await newAccount(db, toAdd);
    reset();
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerDiv}>
        <Pressable
          style={styles.actionButton}
          onPress={() => {
            reset();
            router.back();
          }}
        >
          <Text>Cancel</Text>
        </Pressable>
        <Text style={styles.headerText}>New Account</Text>
        <Pressable
          disabled={!account.name}
          style={({ pressed }) => [
            styles.actionButton,
            styles.doneButton,
            !account.name && styles.doneDisabled,
            pressed && account.name && styles.donePressed,
          ]}
          onPress={handleAddAccount}
        >
          <Text
            style={[
              styles.doneText,
              !account.name && styles.dontTextDisabled,
            ]}
          >
            Done
          </Text>
        </Pressable>
      </View>

      <AccountForm mode="create" />
    </SafeAreaView>
  );
}

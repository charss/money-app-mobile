import InlineDropdown from "@/components/InlineDropdown";
import * as schema from "@/db/schema";
import useDatabase from "@/hooks/useDatabase";
import { newAccount } from "@/services/AccountService";
import { Link } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ACCOUNT_TYPES = ["Regular", "Debt", "Savings"];
export default function NewAccountModal() {
  const [accountName, setAccountName] = useState("");
  const [accountType, setAccountType] = useState(ACCOUNT_TYPES[0]);

  const db = useDatabase();

  const handleAddAccount = async () => {
    if (!accountName || !accountType) {
      let missing = "";
      if (!accountName && !accountType) missing = "name and type";
      else if (!accountName) missing = "name";
      else if (!accountType) missing = "type";

      Alert.alert("Error", `Invalid account. Missing ${missing}.`);
      return;
    }

    let toAdd: schema.NewAccount = {
      name: accountName,
      account_type: accountType,
    };
    newAccount(db, toAdd);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerDiv}>
        <Link href="../">
          <Text>Cancel</Text>
        </Link>
        <Text style={styles.headerText}>Account</Text>
        <Link href="../" onPress={handleAddAccount}>
          <Text>Done</Text>
        </Link>
      </View>

      <TextInput
        style={styles.input}
        onChangeText={setAccountName}
        value={accountName}
        placeholder="Account Name*"
      />
      <InlineDropdown data={ACCOUNT_TYPES} onSelect={setAccountType} />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    padding: 4,
  },
  headerDiv: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-around",
  },
  headerText: {
    fontSize: 20,
  },
  input: {
    height: 40,
    margin: 12,
    borderWidth: 1,
    padding: 10,
  },
});

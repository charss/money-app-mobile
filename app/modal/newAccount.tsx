import InlineDropdown from "@/components/InlineDropdown";
import * as schema from "@/db/schema";
import { newAccount } from "@/services/AccountService";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { Link } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useState } from "react";
import { Text, TextInput, View, StyleSheet } from "react-native";

export default function NewAccountModal() {
  const [accountName, setAccountName] = useState("");
  const [accountType, setAccountType] = useState("");

  const context = useSQLiteContext();
  const db = drizzle(context, { schema });

  const handleAddAccount = async () => {
    let toAdd: schema.NewAccount = {
      name: accountName,
      account_type: accountType,
    };
    newAccount(db, toAdd);
  };

  return (
    <View style={styles.container}>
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
      <InlineDropdown
        data={["Regular", "Debt", "Savings"]}
        onSelect={setAccountType}
      />
    </View>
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

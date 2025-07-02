import * as schema from "@/db/schema";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { SheetManager } from "react-native-actions-sheet";

import { Button, FlatList, StyleSheet, Text, View } from "react-native";

import { toTitleCase } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import { deleteAccount } from "@/services/AccountService";
import "react-native-get-random-values";

export default function AccountScreen() {
  const db = useDatabase();

  const { data } = useLiveQuery(db.select().from(schema.accounts));


  const renderAccounts = (type: string) => {
    let title = toTitleCase(type);
    if (type === "regular") {
      title = "Accounts";
    }

    const toRender = data.filter((x) => x.account_type === type);
    if (toRender.length === 0) {
      return;
    }

    return (
      <View>
        <Text style={styles.typeTitle}>{title}</Text>
        <FlatList
          data={toRender}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View>
              {/* <Text>{item.id}</Text> */}
              <Text style={styles.accountName}>{item.name}</Text>
              <Text>{item.balance}</Text>
              <Button
                title="Delete"
                onPress={() => deleteAccount(db, item.id)}
              />
            </View>
          )}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {renderAccounts("regular")}
      {renderAccounts("savings")}
      <Button
        title="Add Account"
        onPress={async () => {
          SheetManager.show("example-sheet");
          // await newAccount();
          // Alert.alert("Simple Button pressed");
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
    justifyContent: "center",
    // alignItems: "center",
  },
  accounts: {
    marginBottom: 10,
  },
  accountName: {
    fontSize: 18,
  },
  typeTitle: {
    marginBottom: 5,
  },
});

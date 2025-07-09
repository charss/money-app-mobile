import * as schema from "@/db/schema";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { SheetManager } from "react-native-actions-sheet";

import {
  Button,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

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

    const toRender = data.filter((account) => account.account_type === type);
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
            <Pressable
              onPress={async () => {
                SheetManager.show("account-menu-sheet");
              }}
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: pressed ? "rgb(210, 230, 255)" : "white",
                },
              ]}
            >
              <Text style={styles.accountName}>{item.name}</Text>
              <Text>{item.balance}</Text>
              {/* <Button
                title="Delete"
                onPress={() => deleteAccount(db, item.id)}
              /> */}
            </Pressable>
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
  card: {
    flexDirection: "row",
    alignContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DCDCDC",
    justifyContent: "space-between",
    margin: 2,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    backgroundColor: "#FFF",
  },
  accountName: {
    fontSize: 18,
  },
  typeTitle: {
    marginBottom: 5,
  },
});

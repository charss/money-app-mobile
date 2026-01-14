import * as schema from "@/db/schema";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { SheetManager } from "react-native-actions-sheet";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { toTitleCase } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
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
        {toRender.map((item) => (
          <Pressable
            onPress={async () => {
              SheetManager.show("account-menu-sheet", {
                payload: {
                  id: item.id,
                },
              });
            }}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: pressed ? "rgb(210, 230, 255)" : "white",
              },
            ]}
            key={item.id}
          >
            <Text style={styles.accountName}>{item.name}</Text>
            <Text>{item.balance}</Text>
          </Pressable>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.parent}>
      <ScrollView style={styles.container}>
        {renderAccounts("regular")}
        {renderAccounts("savings")}
        {renderAccounts("debt")}
        {/* <Button
          title="Add Account"
          onPress={async () => {
            SheetManager.show("example-sheet");
          }}
        /> */}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  parent: {
    flex: 1,
  },
  container: {
    padding: 10,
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

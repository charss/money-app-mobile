import { accounts } from "@/db/schema";
import useTransactionStore from "@/helper/store/useTransactionStore";
import useDatabase from "@/hooks/useDatabase";
import { isNull, ne, or, sql } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import {
  Button,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import ActionSheet, { SheetManager } from "react-native-actions-sheet";

export default function AccountsDrawerSheet() {
  const db = useDatabase();
  const activeAccount = useTransactionStore((state) => state.account);
  const setAccount = useTransactionStore((state) => state.setAccount);

  const { data } = useLiveQuery(db.select().from(accounts));

  const toRender = data.filter(
    (account) => activeAccount?.id === null || account.id !== activeAccount?.id
  );

  return (
    <ActionSheet
      containerStyle={{
        height: "60%",
        padding: 10,
        paddingVertical: 20,
      }}
      gestureEnabled={true}
      indicatorStyle={{
        width: 0,
        display: "none",
      }}
    >
      <View style={styles.container}>
        <FlatList
          data={toRender}
          numColumns={2}
          columnWrapperStyle={{ gap: 8 }}
          contentContainerStyle={{ gap: 12 }}
          style={{ flex: 1, width: "100%" }}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable
              onPress={async () => {
                setAccount(item);
                SheetManager.hide("accounts-drawer-sheet");
              }}
              style={({ pressed }) => [
                {
                  backgroundColor: pressed ? "rgb(210, 230, 255)" : "white",
                },
                styles.accountCard,
              ]}
            >
              <Text style={styles.accountName}>{item.name}</Text>
              {/* <Text>*BALANCE HERE*</Text> */}
            </Pressable>
          )}
        />
      </View>
    </ActionSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    borderColor: "black",
    height: "100%",
  },
  accountCard: {
    flex: 1,
    padding: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    justifyContent: "space-between",
  },
  accountName: {
    fontSize: 18,
  },
});

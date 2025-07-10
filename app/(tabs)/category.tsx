import DateBar from "@/components/DateBar";
import { accounts, categories, transactions } from "@/db/schema";
import { useDateStore } from "@/helper/store/useDateStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { toTitleCase } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import { and, eq, gte, lte, ne, sql } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { SheetManager } from "react-native-actions-sheet";

export default function CategoryScreen() {
  const db = useDatabase();
  const setAccount = useTransactionStore((state) => state.setAccount);
  const setCategory = useTransactionStore((state) => state.setCategory);
  const { startDate, endDate } = useDateStore();

  let d: Date = new Date();
  let offset = (d.getTimezoneOffset() / 60) * -1 * 3600;

  const whereConditions = [eq(transactions.category_id, categories.id)];

  if (startDate && endDate) {
    whereConditions.push(
      gte(
        sql<string>`DATETIME(unixepoch(${transactions.transaction_date}) + ${offset}, 'unixepoch')`,
        startDate
      ),
      lte(
        sql<string>`DATETIME(unixepoch(${transactions.transaction_date}) + ${offset}, 'unixepoch')`,
        endDate
      )
    );
  }

  const query = db
    .select({
      id: categories.id,
      name: categories.name,
      type: categories.type,
      latestAccountId: categories.latest_account,
      latestAccount: accounts.name,
      latestAccountBalance: accounts.balance,
      transferAccId: categories.transfer_acc_id,
      total: sql<string>`COALESCE(SUM(${transactions.amount}), 0)`,
    })
    .from(categories)
    .leftJoin(accounts, eq(categories.latest_account, accounts.id))
    .leftJoin(transactions, and(...whereConditions))
    .where(ne(categories.type, "transfer"))
    .groupBy(categories.id);

  const { data } = useLiveQuery(query, [startDate, endDate]);

  const renderCategories = (type: string) => {
    const toRender = data.filter((category) => category.type === type);

    if (toRender.length === 0) return;

    return (
      <View>
        <Text style={styles.typeTitle}>{toTitleCase(type)}</Text>
        <FlatList
          data={toRender}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable
              onPress={async () => {
                setAccount({
                  id: item.latestAccountId!,
                  name: item.latestAccount!,
                  balance: item.latestAccountBalance!,
                });
                setCategory(item);
                SheetManager.show("new-transaction-sheet");
              }}
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: pressed ? "rgb(210, 230, 255)" : "white",
                },
              ]}
            >
              <Text style={styles.categoryName}>{item.name}</Text>
              <Text>{item.total}</Text>

              {/* <Button
                title="Delete"
                onPress={() => deleteCategory(db, item.id)}
              /> */}
            </Pressable>
          )}
        />
      </View>
    );
  };

  return (
    <View style={styles.parent}>
      <DateBar />
      <View style={styles.container}>
        {renderCategories("expense")}
        {renderCategories("income")}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  parent: {
    flex: 1,
  },
  container: {
    padding: 10,
    justifyContent: "center",
    gap: 15,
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
  category: {
    marginBottom: 10,
  },
  categoryName: {
    fontSize: 18,
  },
  typeTitle: {
    marginBottom: 5,
  },
});

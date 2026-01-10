import DateBar from "@/components/DateBar";
import { accounts, categories, transactions } from "@/db/schema";
import { useDateStore } from "@/helper/store/useDateStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { toTitleCase } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import { and, between, eq, ne, sql } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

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
      between(
        sql<string>`DATETIME(unixepoch(${transactions.transaction_date}) + ${offset}, 'unixepoch')`,
        startDate,
        endDate
      )
    );
  }

  // const query = db
  //   .select({
  //     id: categories.id,
  //     name: categories.name,
  //     type: categories.type,
  //     latestAccountId: categories.latest_account,
  //     latestAccount: accounts.name,
  //     latestAccountBalance: accounts.balance,
  //     transferAccId: categories.transfer_acc_id,
  //     total: sql<string>`COALESCE(SUM(${transactions.amount}), 0)`,
  //   })
  //   .from(categories)
  //   .leftJoin(accounts, eq(categories.latest_account, accounts.id))
  //   .leftJoin(transactions, and(...whereConditions))
  //   .where(ne(categories.type, "transfer"))
  //   .groupBy(categories.id);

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

  const { data } = useLiveQuery(query);

  const renderCategories = (type: string) => {
    const toRender = data.filter((category) => category.type === type);

    if (toRender.length === 0) return;

    return (
      <View>
        <Text style={styles.typeTitle}>{toTitleCase(type)}</Text>
        {toRender.map((item) => (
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
            key={item.id}
          >
            <View style={styles.progressBar} />
            <Text style={styles.categoryName}>{item.name}</Text>
            <Text style={styles.total}>{item.total}</Text>
          </Pressable>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.parent}>
      <DateBar />
      <ScrollView style={styles.container}>
        {renderCategories("expense")}
        {renderCategories("income")}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  parent: {
    flex: 1,
  },
  container: {
    gap: 15,
    height: "80%",
    padding: 10,
    marginBottom: 20,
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
    borderRadius: 5,
    backgroundColor: "#FFF",
    overflow: "hidden",
  },
  category: {
    marginBottom: 10,
  },
  categoryName: {
    fontSize: 18,
    marginLeft: 15,
  },
  total: { marginRight: 15 },
  typeTitle: {
    marginBottom: 5,
  },
  progressBar: {
    position: "absolute",
    paddingVertical: 30,
    display: "flex",
    height: "100%",
    width: "50%",
    backgroundColor: "#aed6ae",
  },
});

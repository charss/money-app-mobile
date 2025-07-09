import { CategoryDto } from "@/db/dto/CategoryDto";
import { accounts, categories, Categories, transactions } from "@/db/schema";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { toTitleCase } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import { formatInTimeZone } from "date-fns-tz";
import { and, eq, gte, lte, ne, sql } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { SheetManager } from "react-native-actions-sheet";

export default function CategoryScreen() {
  const db = useDatabase();
  const setAccount = useTransactionStore((state) => state.setAccount);
  const setCategory = useTransactionStore((state) => state.setCategory);

  let d: Date = new Date();
  let offset = (d.getTimezoneOffset() / 60) * -1 * 3600;
  let startDate = formatInTimeZone(d, "UTC", "yyyy-MM-dd 00:00");
  let endDate = formatInTimeZone(d, "UTC", "yyyy-MM-dd 23:59");

  const { data } = useLiveQuery(
    db
      .select({
        id: categories.id,
        name: categories.name,
        type: categories.type,
        latestAccountId: categories.latest_account,
        latestAccount: accounts.name,
        latestAccountBalance: accounts.balance,
        transferAccId: categories.transfer_acc_id,
        total: sql<string>`SUM(${transactions.amount})`,
      })
      .from(categories)
      .leftJoin(accounts, eq(categories.latest_account, accounts.id))
      .leftJoin(transactions, eq(transactions.category_id, categories.id))
      .where(
        and(
          ne(categories.type, "transfer"),
          and(
            gte(
              sql<string>`DATETIME(unixepoch(${transactions.transaction_date}) + ${offset}, 'unixepoch')`,
              startDate
            ),
            lte(
              sql<string>`DATETIME(unixepoch(${transactions.transaction_date}) + ${offset}, 'unixepoch')`,
              endDate
            )
          )
        )
      )
      .groupBy(categories.id)
  );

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
    <View style={styles.container}>
      {renderCategories("expense")}
      {renderCategories("income")}
    </View>
  );
}

const styles = StyleSheet.create({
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

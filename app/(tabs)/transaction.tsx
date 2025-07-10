import { accounts, categories, transactions } from "@/db/schema";
import useDatabase from "@/hooks/useDatabase";
import { and, eq, gte, lte, sql } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
// import { format } from "date-fns";
import DateBar from "@/components/DateBar";
import { useDateStore } from "@/helper/store/useDateStore";
import { format } from "date-fns-tz";
import { getLocales } from "expo-localization";

export default function TransactionScreen() {
  const db = useDatabase();
  const { startDate, endDate } = useDateStore();
  let d: Date = new Date();

  let offset = (d.getTimezoneOffset() / 60) * -1 * 3600;

  const whereConditions = [];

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

  const { data } = useLiveQuery(
    db
      .select({
        id: transactions.id,
        amount: transactions.amount,
        accountId: transactions.account_id,
        accountName: accounts.name,
        categoryId: transactions.category_id,
        categoryName: categories.name,
        type: categories.type,
        transactionDate: sql<string>`DATETIME(unixepoch(${transactions.transaction_date}) + 28800, 'unixepoch')`,
      })
      .from(transactions)
      .leftJoin(accounts, eq(transactions.account_id, accounts.id))
      .leftJoin(categories, eq(transactions.category_id, categories.id))
      .where(and(...whereConditions)),
    [startDate, endDate]
  );

  const bgColorStyle = (transactionType: string) => {
    let color = "#6B7280";

    if (transactionType === "expense") {
      color = "#DD4B2B";
    } else if (transactionType === "income") {
      color = "#14B745";
    }
    return { color };
  };

  return (
    <View style={styles.parent}>
      <DateBar />
      <View style={styles.container}>
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable>
              <View style={styles.card}>
                <View style={styles.leftSide}>
                  <Text style={styles.transactionDate}>
                    {format(item.transactionDate, "dd MMM yyyy")}
                  </Text>
                  <Text style={styles.category}>{item.categoryName}</Text>
                  <Text style={styles.account}>{item.accountName}</Text>
                </View>

                <Text style={[styles.amount, bgColorStyle(item.type!)]}>
                  {getLocales()[0].currencySymbol}
                  {item.amount}
                </Text>
                {/* <Button
                  title="Delete"
                  onPress={() => deleteCategory(db, item.id)}
                /> */}
              </View>
            </Pressable>
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  parent: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
  },
  card: {
    flexDirection: "row",
    alignContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DCDCDC",
    justifyContent: "space-between",
    margin: 5,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    backgroundColor: "#FFF",
  },
  leftSide: {
    gap: 3,
  },
  amount: {
    fontSize: 20,
    fontWeight: "600",
  },
  category: {
    fontSize: 15,
  },
  account: {
    fontSize: 12,
  },
  transactionDate: {
    fontSize: 10,
    color: "rgb(107, 114, 128)",
  },
});

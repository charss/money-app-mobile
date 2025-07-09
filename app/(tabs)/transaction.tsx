import { accounts, categories, transactions } from "@/db/schema";
import useDatabase from "@/hooks/useDatabase";
import { and, eq, gte, lte, sql } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { View, StyleSheet, FlatList, Pressable, Text } from "react-native";
// import { format } from "date-fns";
import { format, formatInTimeZone } from "date-fns-tz";
import { getCalendars, getLocales } from "expo-localization";
// import { formatInTimeZone } from "date-fns-tz";

export default function TransactionScreen() {
  const db = useDatabase();
  const timezone = getCalendars()[0].timeZone;

  let d: Date = new Date();
  let offset = (d.getTimezoneOffset() / 60) * -1 * 3600;
  let startDate = formatInTimeZone(d, "UTC", "yyyy-MM-dd 00:00");
  let endDate = formatInTimeZone(d, "UTC", "yyyy-MM-dd 23:59");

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
      .where(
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
                <Text>{item.accountName}</Text>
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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 10,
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
    fontSize: 30,
    fontWeight: "600",
  },
  category: {
    fontSize: 20,
  },
  transactionDate: {
    color: "rgb(107, 114, 128)",
  },
});

import { accounts, categories, transactions } from "@/db/schema";
import useDatabase from "@/hooks/useDatabase";
import { and, eq, gte, lte, sql } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
// import { format } from "date-fns";
import DateBar from "@/components/DateBar";
import { useDateStore } from "@/helper/store/useDateStore";
import { format } from "date-fns-tz";
import { SheetManager } from "react-native-actions-sheet";
import { CATEGORY_TYPES, CURRENCY } from "@/constants/General";
import useTransactionStore from "@/helper/store/useTransactionStore";

export default function TransactionScreen() {
  const db = useDatabase();
  const setAccount = useTransactionStore((state) => state.setAccount);
  const setCategory = useTransactionStore((state) => state.setCategory);
  const setId = useTransactionStore((state) => state.setId);
  const setAmount = useTransactionStore((state) => state.setAmount);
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
      .where(and(...whereConditions))
      .orderBy(sql`${transactions.transaction_date} DESC`),
    [startDate, endDate]
  );

  let toRender = new Map<string, typeof data>();

  data.forEach((transaction) => {
    let dateKey = transaction.transactionDate.substring(0, 10);
    if (!toRender.has(dateKey)) {
      toRender.set(dateKey, [transaction]);
      return;
    }

    let arr = toRender.get(dateKey);
    arr?.push(transaction);
  });

  const bgColorStyle = (transactionType: string) => {
    let color = "#6B7280";

    if (transactionType === CATEGORY_TYPES.EXPENSE) {
      color = "#DD4B2B";
    } else if (transactionType === CATEGORY_TYPES.INCOME) {
      color = "#14B745";
    }
    return { color };
  };

  return (
    <View style={styles.parent}>
      <DateBar />
      <ScrollView style={styles.container}>
        {Array.from(toRender.entries()).map(([key, value]) => (
          <View key={key} style={styles.section}>
            <View style={styles.dateHeader}>
              <Text style={styles.dayText}>{format(new Date(key), "dd")}</Text>
              <View style={styles.dateAddtl}>
                <Text style={styles.week}>
                  {format(new Date(key), "EEEE").toUpperCase()}
                </Text>
                <Text style={styles.month}>
                  {format(new Date(key), "LLLL yyy").toUpperCase()}
                </Text>
              </View>
            </View>
            {value.map((item, index) => (
              <Pressable
                style={styles.card}
                key={item.id}
                onPress={() => {
                  setAccount({
                    id: item.accountId!,
                    name: item.accountName!,
                    balance: 0
                  });
                  setCategory({
                    id: item.categoryId,
                    name: item.categoryName!,
                    type: item.type!,
                  })
                  setId(item.id);
                  setAmount(item.amount);
                  
                  SheetManager.show("transaction-menu-sheet", {
                    payload: {
                      id: item.id,
                      type: item.type!,
                      accountId: item.accountId,
                      categoryId: item.categoryId,
                      amount: item.amount,
                    },
                  });
                }}
              >
                <View style={styles.leftSide}>
                  <Text style={styles.category}>{item.categoryName}</Text>
                  <Text style={styles.account}>{item.accountName}</Text>
                </View>

                <Text style={[styles.amount, bgColorStyle(item.type!)]}>
                  {`${CURRENCY}${item.amount}`}
                </Text>
              </Pressable>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  parent: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  section: {
    padding: 10,
    gap: 5,
  },
  dateHeader: {
    flex: 1,
    height: "100%",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 5,
    marginBottom: 5,
  },
  dayText: {
    fontSize: 35,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 5,
    height: "100%",
    fontWeight: "200",
  },
  dateAddtl: {
    alignContent: "center",
    justifyContent: "center",
    height: "100%",
  },
  week: {
    fontSize: 10,
    fontWeight: "200",
  },
  month: {
    fontSize: 13,
  },
  card: {
    flexDirection: "row",
    alignContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DCDCDC",
    justifyContent: "space-between",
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
});

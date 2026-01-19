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
import {
  CURRENCY,
} from "@/constants/General";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { formatAmount } from "@/helper/textUtil";
import { CategoryTypes } from "@/types/CategoryTypes";

export default function TransactionScreen() {
  const db = useDatabase();
  const {
    setAccount,
    setCategory,
    setId,
    setAmount,
    setDescription,
    setTransactionDate,
  } = useTransactionStore();
  const { startDate, endDate } = useDateStore();
  let d: Date = new Date();
  let offset = (d.getTimezoneOffset() / 60) * -1 * 3600;

  const whereConditions = [];

  if (startDate && endDate) {
    whereConditions.push(
      gte(
        sql<string>`DATETIME(unixepoch(${transactions.transaction_date}) + ${offset}, 'unixepoch')`,
        startDate,
      ),
      lte(
        sql<string>`DATETIME(unixepoch(${transactions.transaction_date}) + ${offset}, 'unixepoch')`,
        endDate,
      ),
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
        description: transactions.description,
        transactionDate: sql<string>`DATETIME(unixepoch(${transactions.transaction_date}) + 28800, 'unixepoch')`,
      })
      .from(transactions)
      .leftJoin(accounts, eq(transactions.account_id, accounts.id))
      .leftJoin(categories, eq(transactions.category_id, categories.id))
      .where(and(...whereConditions))
      .orderBy(sql`${transactions.transaction_date} DESC`),
    [startDate, endDate],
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

    if (transactionType === CategoryTypes.EXPENSE) {
      color = "#DD4B2B";
    } else if (transactionType === CategoryTypes.INCOME) {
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
                    balance: 0,
                  });
                  setCategory({
                    id: item.categoryId,
                    name: item.categoryName!,
                    type: item.type!,
                  });
                  setId(item.id);
                  setAmount(item.amount);
                  setDescription(item.description ?? "");
                  setTransactionDate(item.transactionDate);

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
                  <Text style={styles.category}>
                    {item.type === CategoryTypes.SYSTEM
                      ? "Balance Adjustment"
                      : item.categoryName}
                  </Text>
                  <Text style={styles.account}>{item.accountName}</Text>

                  {item.description && item.description.trim() !== "" && (
                    <Text style={styles.descriptionText} numberOfLines={1}>
                      {item.description}
                    </Text>
                  )}
                </View>

                <View style={styles.rightSide}>
                  <Text style={[styles.amountText, bgColorStyle(item.type!)]}>
                    {item.type === CategoryTypes.SYSTEM
                      ? item.amount >= 0
                        ? "+"
                        : "-"
                      : item.type === CategoryTypes.EXPENSE
                        ? "-"
                        : "+"}
                    {CURRENCY}
                    {formatAmount(Math.abs(item.amount))}
                  </Text>
                </View>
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
    alignItems: "flex-start",
    borderColor: "#FFF",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 5,
    backgroundColor: "#FFF",
  },
  leftSide: {
    flex: 1,
    paddingRight: 10,
    justifyContent: "flex-start",
  },
  amount: {
    fontSize: 20,
    fontWeight: "600",
  },
  category: {
    fontSize: 17,
    fontWeight: 700,
    color: "#1C1C1E",
    lineHeight: 22,
  },
  account: {
    fontSize: 13,
    fontWeight: 400,
    color: "#8E8E93",
    marginTop: 2,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  descriptionText: {
    fontSize: 13,
    color: "#A1A1A6",
    marginTop: 6,
    fontStyle: "italic",
    paddingLeft: 10,
    borderLeftWidth: 2,
    borderLeftColor: "#E5E5EA",
    lineHeight: 18,
  },
  rightSide: {
    alignItems: "flex-end",
    justifyContent: "flex-start",
    paddingTop: 1,
  },
  amountText: {
    fontSize: 20,
    fontWeight: "300",
    textAlign: "right",
    lineHeight: 22,
    fontVariant: ["tabular-nums"],
  },
});

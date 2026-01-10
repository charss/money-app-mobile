import DateBarBudget from "@/components/DateBarBudget";
import { CATEGORY_TYPES, CURRENCY } from "@/constants/General";
import { budgets, categories, transactions } from "@/db/schema";
import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { toTitleCase } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import { endOfMonth, startOfMonth } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";
import { and, between, eq, ne, sql } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { getCalendars } from "expo-localization";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { SheetManager } from "react-native-actions-sheet";

export default function BudgetScreen() {
  const db = useDatabase();
  const month = useDateBudgetStore((state) => state.month);
  const year = useDateBudgetStore((state) => state.year);
  const update = useDateBudgetStore((state) => state.update);
  const setCategory = useTransactionStore((state) => state.setCategory);
  const timezone = getCalendars()[0].timeZone;

  let startDate = formatInTimeZone(
    startOfMonth(new Date(`${year}-${month}-01T00:00:00Z`)),
    timezone!,
    "yyyy-MM-dd HH:mm"
  );
  let endDate = formatInTimeZone(
    endOfMonth(startDate),
    timezone!,
    "yyyy-MM-dd HH:mm"
  );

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

  const query = db
    .select({
      id: categories.id,
      name: categories.name,
      type: categories.type,
      total: sql<number>`COALESCE(SUM(${transactions.amount}), 0)`,
      budgetId: budgets.id,
      budgetAmount: sql<number>`COALESCE(${budgets.amount}, 0)`,
      prevBudgetId: budgets.prev_budget_id,
      // month: budgets.month,
      // year: budgets.year,
    })
    .from(categories)
    .leftJoin(transactions, and(...whereConditions))
    .leftJoin(
      budgets,
      and(
        eq(categories.id, budgets.category_id),
        eq(sql`${month}`, budgets.month),
        eq(sql`${year}`, budgets.year),
        eq(sql`${true}`, budgets.isActive)
      )
    )
    .where(ne(categories.type, "transfer"))
    .groupBy(categories.id);

  const { data } = useLiveQuery(query, [month, year, update]);

  const renderCategories = (type: string) => {
    let totalBudget = 0;
    let totalAmount = 0;
    const withBudget = data.filter((item) => {
      if (item.type === type && item.budgetId && item.budgetAmount > 0) {
        totalBudget += item.budgetAmount;
        totalAmount += item.total;
        return item;
      }
    });

    let typeBgColor = "#b85649";

    let totalRemainingBudget = totalBudget - totalAmount;

    if (type === CATEGORY_TYPES.INCOME) {
      typeBgColor = "#59874e";
      totalRemainingBudget = totalAmount - totalBudget;
    }

    const withoutBudget = data.filter(
      (item) =>
        item.type === type &&
        (item.budgetId === null || item.budgetAmount === 0)
    );

    if (withBudget.length + withoutBudget.length === 0) return;

    return (
      <View style={{ marginBottom: 10 }}>
        <View
          style={[
            styles.typeDiv,
            {
              backgroundColor: typeBgColor,
            },
          ]}
        >
          <View style={styles.progressBar}></View>
          <View style={styles.leftSide}>
            <Text style={styles.typeTitle}>{toTitleCase(type)}</Text>
            <Text style={styles.typeTitle}>{`${CURRENCY}${totalAmount}`}</Text>
          </View>

          <View style={styles.budgetDiv}>
            <Text
              style={[
                styles.remainingBudget,
                {
                  color: totalRemainingBudget < 0 ? "red" : "green",
                },
              ]}
            >{`${CURRENCY}${Math.abs(totalRemainingBudget)}`}</Text>
            <View style={styles.budgetAmountDiv}>
              <Text
                style={styles.typeTitle}
              >{`${CURRENCY}${totalBudget}`}</Text>
            </View>
          </View>
        </View>
        <View>
          {withBudget.map((item) => {
            let percent = (item.total / item.budgetAmount) * 100;
            if (percent === 0) {
              percent = 1.2;
            }
            let remainingBudget = item.budgetAmount - item.total;
            if (item.type === CATEGORY_TYPES.INCOME) {
              remainingBudget = item.total - item.budgetAmount;
            }

            return (
              <Pressable
                onPress={async () => {
                  setCategory(item);
                  SheetManager.show("budget-sheet", {
                    payload: {
                      categoryId: item.id,
                      name: item.name,
                      budgetAmount: item.budgetAmount,
                      budgetId: item.budgetId,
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
                <View style={[styles.progressBar, { width: `${percent}%` }]} />
                <View style={styles.leftSide}>
                  <Text style={styles.categoryName}>{item.name}</Text>
                  {item.budgetId && (
                    <Text
                      style={styles.totalAmount}
                    >{`${CURRENCY}${item.total}`}</Text>
                  )}
                </View>
                {item.budgetId ? (
                  <View style={styles.budgetDiv}>
                    <Text
                      style={[
                        styles.remainingBudget,
                        {
                          color: remainingBudget < 0 ? "red" : "green",
                        },
                      ]}
                    >
                      {`${CURRENCY}${Math.abs(remainingBudget)}`}
                    </Text>
                    <View style={styles.budgetAmountDiv}>
                      <Text style={styles.budgetText}>Budget</Text>
                      <Text style={styles.totalBudget}>
                        {`${CURRENCY}${item.budgetAmount}`}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <Text
                    style={styles.totalAmount}
                  >{`${CURRENCY}${item.total}`}</Text>
                )}
              </Pressable>
            );
          })}
        </View>
        {withoutBudget.length > 0 && <View style={styles.dividerLine} />}
        <View style={styles.unbudgetedDiv}>
          {withoutBudget.map((item) => {
            return (
              <Pressable
                onPress={async () => {
                  setCategory(item);
                  SheetManager.show("budget-sheet", {
                    payload: {
                      categoryId: item.id,
                      name: item.name,
                      budgetAmount: item.budgetAmount,
                      budgetId: item.budgetId,
                    },
                  });
                }}
                style={({ pressed }) => [
                  styles.unbudgetedCard,
                  {
                    backgroundColor: pressed ? "rgb(210, 230, 255)" : "white",
                  },
                ]}
                key={item.id}
              >
                <Text style={styles.unbudgetedName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.unbudgetedTotal}>{item.total}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.parent}>
      <DateBarBudget />
      <ScrollView style={styles.container}>
        {renderCategories(CATEGORY_TYPES.EXPENSE)}
        {renderCategories(CATEGORY_TYPES.INCOME)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  parent: {
    flex: 1,
  },
  container: {
    height: "80%",
    // padding: 10,
    marginBottom: 20,
  },
  dividerLine: {
    height: 1,
    width: "100%",
    backgroundColor: "#ccc",
    marginVertical: 10,
  },
  unbudgetedDiv: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-evenly",
    gap: 9,
    flexWrap: "wrap",
    padding: 9,
  },
  unbudgetedCard: {
    flexGrow: 1,
    width: "22%",
    maxWidth: "25%",
    borderWidth: 1,
    borderColor: "#DCDCDC",
    paddingVertical: 10,
    paddingHorizontal: 5,
    borderRadius: 5,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  unbudgetedName: { fontSize: 12 },
  unbudgetedTotal: {},
  card: {
    position: "relative",
    flexDirection: "row",
    alignContent: "center",
    alignItems: "center",
    // borderWidth: 1,
    borderColor: "#DCDCDC",
    justifyContent: "space-between",
    // margin: 2,
    paddingVertical: 10,
    // borderRadius: 5,
    backgroundColor: "#FFF",
    overflow: "hidden",
  },
  category: {
    marginBottom: 10,
  },
  leftSide: {
    marginLeft: 15,
  },
  categoryName: {
    fontSize: 18,
  },
  totalAmount: { marginRight: 15 },
  typeDiv: {
    flex: 1,
    justifyContent: "space-between",
    alignContent: "center",
    padding: 10,
    flexDirection: "row",
    overflow: "hidden",
    backgroundColor: "#b85649",
  },
  typeTitle: {},
  progressBar: {
    position: "absolute",
    paddingVertical: 30,
    display: "flex",
    height: "100%",
    // width: "50%",
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,

    backgroundColor: "#aed6ae",
  },
  budgetDiv: {
    alignItems: "flex-end",
    marginRight: 15,
  },
  budgetAmountDiv: {
    flexDirection: "row",
    gap: 2,
    alignItems: "center",
  },
  budgetText: {
    fontSize: 10,
  },
  totalBudget: {
    fontWeight: "500",
  },
  remainingBudget: {},
});

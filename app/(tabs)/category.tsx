import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { and, eq, gte, lte, ne, sql } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";

import DateBar from "@/components/DateBar";
import { accounts, categories, transactions } from "@/db/schema";
import { useDateStore } from "@/helper/store/useDateStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { formatAmount } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import { CategoryTypes } from "@/types/CategoryTypes";
import { useCategoryStore } from "@/helper/store/useCategoryStore";
import { prepareTransactionDate } from "@/helper/dateUtil";
import { getNormalizedDateSQL } from "@/helper/sqlUtil";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import { useSheetActions } from "@/hooks/useSheetAction";
import { CURRENCY } from "@/constants/General";

export default function CategoryScreen() {
  const db = useDatabase();
  const {
    setAccount,
    setCategory,
    setAmount,
    setType,
    setDescription,
    setTransactionDate,
  } = useTransactionStore();
  const { openNewTransaction } = useSheetActions();
  const { openCategoryMenu } = useSheetActions();

  const setEditCategory = useCategoryStore((state) => state.setCategory);
  const { startDate, endDate, dateStatus } = useDateStore();

  const [activeTab, setActiveTab] = useState(CategoryTypes.EXPENSE);

  let d: Date = new Date();
  let offset = (d.getTimezoneOffset() / 60) * -1 * 3600;
  const normalizedDate = getNormalizedDateSQL(
    transactions.transaction_date,
    offset,
  );

  const whereConditions = [
    eq(transactions.category_id, categories.id),
    startDate && endDate
      ? gte(normalizedDate, sql`datetime(${startDate})`)
      : undefined,
    startDate && endDate
      ? lte(normalizedDate, sql`datetime(${endDate})`)
      : undefined,
  ].filter(Boolean);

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
        total: sql<string>`COALESCE(SUM(${transactions.amount}), 0)`,
        _updated_at: sql<string>`MAX(${transactions._updated_at})`,
      })
      .from(categories)
      .leftJoin(accounts, eq(categories.latest_account, accounts.id))
      .leftJoin(transactions, and(...whereConditions))
      .where(ne(categories.type, CategoryTypes.TRANSFER))
      .groupBy(categories.id),
    [startDate, endDate],
  );

  const renderCategories = (type: CategoryTypes) => {
    const toRender = data?.filter((category) => category.type === type) || [];
    if (toRender.length === 0)
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No {type} categories found</Text>
        </View>
      );

    return (
      <View style={styles.cardGroup}>
        {toRender.map((item, index) => (
          <Pressable
            key={item.id}
            onPress={async () => {
              setAccount({
                id: item.latestAccountId!,
                name: item.latestAccount!,
                balance: item.latestAccountBalance!,
              });
              setCategory(item);
              setAmount(0);
              setDescription("");
              setType("new");

              setTransactionDate(
                prepareTransactionDate(
                  dateStatus,
                  undefined,
                  startDate,
                  endDate,
                ),
              );

              openNewTransaction();
            }}
            onLongPress={() => {
              setEditCategory(item);
              openCategoryMenu();
            }}
            style={({ pressed }) => [
              styles.row,
              { backgroundColor: pressed ? "#f8fafc" : "white" },
            ]}
          >
            <Text style={styles.categoryName}>{item.name}</Text>
            <View style={styles.amountContainer}>
              <Text
                style={[
                  styles.total,
                  {
                    color:
                      type === CategoryTypes.EXPENSE ? "#ef4444" : "#22c55e",
                  },
                ]}
              >
                {CURRENCY}
                {formatAmount(parseFloat(item.total))}
              </Text>
            </View>
            {index !== toRender.length - 1 && <View style={styles.divider} />}
          </Pressable>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.parent}>
      <DateBar />

      <View style={styles.tabWrapper}>
        <View style={styles.segmentedControl}>
          <Pressable
            onPress={() => setActiveTab(CategoryTypes.EXPENSE)}
            style={[
              styles.segment,
              activeTab === CategoryTypes.EXPENSE && styles.activeSegment,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                activeTab === CategoryTypes.EXPENSE && styles.activeSegmentText,
              ]}
            >
              Expense
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab(CategoryTypes.INCOME)}
            style={[
              styles.segment,
              activeTab === CategoryTypes.INCOME && styles.activeSegment,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                activeTab === CategoryTypes.INCOME && styles.activeSegmentText,
              ]}
            >
              Income
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {renderCategories(activeTab)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  parent: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  tabWrapper: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  segmentedControl: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    padding: 3,
    height: 46,
  },
  segment: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },
  activeSegment: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 0.5,
    borderColor: "#E2E8F0",
  },
  segmentText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#64748B",
  },
  activeSegmentText: {
    color: "#1E293B",
  },
  cardGroup: {
    backgroundColor: "white",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 18,
    paddingHorizontal: 16,
    position: "relative",
  },
  categoryName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#1e293b",
  },
  amountContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  total: {
    fontSize: 17,
    fontWeight: "700",
  },
  divider: {
    position: "absolute",
    bottom: 0,
    right: 0,
    left: 16,
    height: 1,
    backgroundColor: "#f1f5f9",
  },
  emptyState: {
    alignItems: "center",
    marginTop: 60,
  },
  emptyText: {
    color: "#94a3b8",
    fontSize: 16,
  },
});

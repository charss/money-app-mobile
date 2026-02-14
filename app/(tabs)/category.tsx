import { globalStyles } from "@/assets/styles/globalStyles";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { and, eq, gte, lte, ne, sql } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { Archive, ChevronRight, ChevronDown } from "lucide-react-native";

import DateBar from "@/components/DateBar";
import { accounts, categories, transactions } from "@/db/schema";
import { useDateStore } from "@/helper/store/useDateStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { formatAmount } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import { CategorySummary, CategoryTypes } from "@/types/CategoryTypes";
import { useCategoryStore } from "@/helper/store/useCategoryStore";
import { getNormalizedDateSQL } from "@/helper/sqlUtil";
import { useSheetActions } from "@/hooks/useSheetAction";
import { CURRENCY } from "@/constants/General";
import TabController from "@/components/TabController";

export default function CategoryScreen() {
  const db = useDatabase();
  const { initializeNew } = useTransactionStore();
  const { openNewTransaction, openCategoryMenu } = useSheetActions();

  const setEditCategory = useCategoryStore((state) => state.setCategory);
  const { startDate, endDate, dateStatus } = useDateStore();

  const [activeTab, setActiveTab] = useState(CategoryTypes.EXPENSE);
  const [showArchived, setShowArchived] = useState(false);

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
        isArchive: categories.is_archive,
        _updated_at: sql<string>`MAX(${transactions._updated_at})`,
      })
      .from(categories)
      .leftJoin(accounts, eq(categories.latest_account, accounts.id))
      .leftJoin(transactions, and(...whereConditions))
      .where(ne(categories.type, CategoryTypes.TRANSFER))
      .groupBy(categories.id),
    [startDate, endDate],
  );

  const categorySummaries: CategorySummary[] = (data as any) ?? [];

  const renderCategoryRow = (
    item: any,
    isLast: boolean,
    type: CategoryTypes,
  ) => {
    const parsedTotal = parseFloat(item.total);
    return (
      <Pressable
        key={item.id}
        onPress={async () => {
          initializeNew(item, { dateStatus, startDate, endDate });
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
              parsedTotal === 0
                ? globalStyles.neutralBalanceColor
                : type === CategoryTypes.EXPENSE
                  ? globalStyles.negativeBalanceColor
                  : globalStyles.positiveBalanceColor,
            ]}
          >
            {CURRENCY}
            {formatAmount(parsedTotal)}
          </Text>
        </View>
        {!isLast && <View style={styles.divider} />}
      </Pressable>
    );
  };

  const renderCategories = (type: CategoryTypes) => {
    const allOfCurrentType =
      categorySummaries.filter((category) => category.type === type) || [];
    const toRender = allOfCurrentType.filter((c) => !c.isArchive);
    const archivedToRender = allOfCurrentType.filter((c) => c.isArchive);

    return (
      <View>
        {toRender.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No {type} categories found</Text>
          </View>
        ) : (
          <View style={styles.cardGroup}>
            {toRender.map((item, index) =>
              renderCategoryRow(item, index === toRender.length - 1, type),
            )}
          </View>
        )}

        {archivedToRender.length > 0 && (
          <View style={globalStyles.archiveContainer}>
            <Pressable
              onPress={() => setShowArchived(!showArchived)}
              style={globalStyles.archiveHeader}
            >
              <View style={globalStyles.archiveLabelRow}>
                <Archive size={14} color="#94A3B8" />
                <Text style={globalStyles.archiveTitle}>
                  ARCHIVED ({archivedToRender.length})
                </Text>
              </View>
              {showArchived ? (
                <ChevronDown size={16} color="#94A3B8" />
              ) : (
                <ChevronRight size={16} color="#94A3B8" />
              )}
            </Pressable>

            {showArchived && (
              <View style={[styles.cardGroup, globalStyles.archiveGroup]}>
                {archivedToRender.map((item, index) =>
                  renderCategoryRow(
                    item,
                    index === archivedToRender.length - 1,
                    type,
                  ),
                )}
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.parent}>
      <DateBar />
      <TabController
        tabs={[CategoryTypes.EXPENSE, CategoryTypes.INCOME]}
        activeTab={activeTab}
        onChange={(type) => setActiveTab(type)}
      />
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

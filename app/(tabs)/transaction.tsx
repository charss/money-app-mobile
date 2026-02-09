import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns-tz";
import React, { memo, useMemo } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import useDatabase from "@/hooks/useDatabase";
import { getFilteredTransaction } from "@/services/TransactionServices";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";

import DateBar from "@/components/DateBar";
import FilterBar from "@/components/FilterBar";
import LoadingScreen from "@/components/LoadingScreen";

import { useDateStore } from "@/helper/store/useDateStore";
import { useFilterStore } from "@/helper/store/useFilterStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { useSheetActions } from "@/hooks/useSheetAction";

import { CURRENCY } from "@/constants/General";
import { formatAmount } from "@/helper/textUtil";
import { CategoryTypes } from "@/types/CategoryTypes";
import { TransactionRow } from "@/types/TransactionTypes";
import { useShallow } from "zustand/react/shallow";

/* ---------------------------------- Icons --------------------------------- */

const TRANSACTION_ICONS: Record<string, { name: any; color: string }> = {
  [CategoryTypes.TRANSFER]: { name: "swap-horizontal", color: "#5856D6" },
  [CategoryTypes.EXPENSE]: { name: "arrow-up-circle", color: "#DD4B2B" },
  [CategoryTypes.INCOME]: { name: "arrow-down-circle", color: "#14B745" },
  [CategoryTypes.SYSTEM]: { name: "settings-outline", color: "#6B7280" },
};

const getTransactionMeta = (type: string, amount: number) => {
  const icon = TRANSACTION_ICONS[type] ?? {
    name: "help-circle-outline",
    color: "#6B7280",
  };

  let prefix = "";
  if (type === CategoryTypes.EXPENSE) prefix = "-";
  else if (type === CategoryTypes.INCOME) prefix = "+";
  else if (type === CategoryTypes.TRANSFER) prefix = amount < 0 ? "-" : "";
  else if (type === CategoryTypes.SYSTEM) prefix = amount >= 0 ? "+" : "-";

  return { ...icon, prefix };
};

/* ----------------------------- Memoized Row ------------------------------ */

const TransactionItem = memo(function TransactionItem({
  item,
  onPress,
}: {
  item: TransactionRow;
  onPress: () => void;
}) {
  const meta = getTransactionMeta(item.type!, item.amount);

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View
        style={[styles.iconContainer, { backgroundColor: meta.color + "15" }]}
      >
        <Ionicons name={meta.name} size={20} color={meta.color} />
      </View>

      <View style={styles.leftSide}>
        <Text style={styles.category} numberOfLines={1}>
          {item.type === CategoryTypes.TRANSFER
            ? `To ${item.categoryName}`
            : item.type === CategoryTypes.SYSTEM
              ? "Balance Adjustment"
              : item.categoryName}
        </Text>
        <Text style={styles.accountSubtext}>{item.accountName}</Text>

        {item.description && (
          <View style={styles.descriptionWrapper}>
            <Text style={styles.descriptionText} numberOfLines={2}>
              {item.description}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.rightSide}>
        <Text style={[styles.amountText, { color: meta.color }]}>
          {meta.prefix}
          {CURRENCY}
          {formatAmount(Math.abs(item.amount))}
        </Text>
      </View>
    </Pressable>
  );
});

/* ------------------------------ Main Screen ------------------------------- */

export default function TransactionScreen() {
  const db = useDatabase();
  const { startDate, endDate } = useDateStore();
  const { initializeEdit } = useTransactionStore();
  const { openTransactionMenu } = useSheetActions();

  const accountIds = useFilterStore(
    useShallow((s) => s.selectedAccounts.map((a) => a.id)),
  );
  const categoryIds = useFilterStore(
    useShallow((s) => s.selectedCategories.map((c) => c.id)),
  );

  const query = getFilteredTransaction(db, {
    startDate,
    endDate,
    accountIds,
    categoryIds,
  });

  const { data } = useLiveQuery(query, [
    startDate,
    endDate,
    JSON.stringify(accountIds),
    JSON.stringify(categoryIds),
  ]);

  const sections = useMemo(() => {
    if (!data) return [];
    const map = new Map<string, TransactionRow[]>();

    for (const tx of data) {
      const key = (tx.transactionDate as string).substring(0, 10);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(tx as TransactionRow);
    }

    return Array.from(map.entries()).map(([date, items]) => ({
      date,
      items,
    }));
  }, [data]);

  if (!data) return <LoadingScreen />;

  return (
    <View style={styles.parent}>
      <DateBar />
      <FilterBar />

      <FlatList
        data={sections}
        keyExtractor={(item) => item.date}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.section}>
            <View style={styles.dateHeader}>
              <Text style={styles.dayText}>
                {format(new Date(item.date), "dd")}
              </Text>
              <View>
                <Text style={styles.week}>
                  {format(new Date(item.date), "EEEE").toUpperCase()}
                </Text>
                <Text style={styles.month}>
                  {format(new Date(item.date), "LLLL yyy").toUpperCase()}
                </Text>
              </View>
            </View>

            {item.items.map((tx) => (
              <TransactionItem
                key={tx.id}
                item={tx}
                onPress={() => {
                  initializeEdit(tx);
                  openTransactionMenu({
                    id: tx.id,
                    type: tx.type!,
                    accountId: tx.accountId,
                    categoryId: tx.categoryId,
                    amount: tx.amount,
                    planId: tx.planId,
                  });
                }}
              />
            ))}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  parent: { flex: 1, backgroundColor: "#F8FAFC" },
  listContent: { paddingBottom: 24 },
  section: { paddingHorizontal: 16, paddingBottom: 10 },
  dateHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  dayText: {
    fontSize: 32,
    fontWeight: "300",
    color: "#1E293B",
    marginRight: 8,
  },
  week: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748B",
    letterSpacing: 1,
  },
  month: { fontSize: 12, color: "#94A3B8" },

  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 16,
    backgroundColor: "#FFF",
    marginBottom: 8,
    elevation: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  leftSide: { flex: 1, justifyContent: "center", paddingRight: 8 },
  category: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1E293B",
  },

  accountSubtext: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 1,
  },
  descriptionWrapper: {
    marginTop: 4,
    paddingLeft: 8,
    borderLeftWidth: 2,
    borderLeftColor: "#E2E8F0",
  },
  descriptionText: {
    fontSize: 13,
    color: "#475569",
    fontStyle: "italic",
    lineHeight: 18,
  },
  rightSide: {
    alignItems: "flex-end",
    justifyContent: "flex-start",
    paddingTop: 2,
  },
  amountText: {
    fontSize: 17,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
});

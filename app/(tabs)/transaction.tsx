import useDatabase from "@/hooks/useDatabase";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import DateBar from "@/components/DateBar";
import { useDateStore } from "@/helper/store/useDateStore";
import { format } from "date-fns-tz";
import { SheetManager } from "react-native-actions-sheet";
import { CURRENCY } from "@/constants/General";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { formatAmount } from "@/helper/textUtil";
import { CategoryTypes } from "@/types/CategoryTypes";
import { getFilteredTransaction } from "@/services/TransactionServices";
import LoadingScreen from "@/components/LoadingScreen";
import { TransactionRow } from "@/types/TransactionTypes";
import { useFilterStore } from "@/helper/store/useFilterStore";
import { useMemo } from "react";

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
  const {
    selectedAccounts,
    selectedCategories,
    toggleAccount,
    toggleCategory,
    getAccountIds,
    getCategoryIds,
    clearFilters,
  } = useFilterStore();
  const hasHydrated = useDateStore.persist.hasHydrated();

  const accountIds = getAccountIds();
  const categoryIds = getCategoryIds();

  const { data } = useLiveQuery(
    getFilteredTransaction(db, {
      startDate,
      endDate,
      accountIds,
      categoryIds,
      offset: (new Date().getTimezoneOffset() / 60) * -1 * 3600,
    }),
    [
      startDate,
      endDate,
      JSON.stringify(accountIds),
      JSON.stringify(categoryIds),
      hasHydrated,
    ],
  );

  const groupedTransactions = useMemo(() => {
    const toRender = new Map<string, TransactionRow[]>();
    if (!data) return toRender;

    for (const transaction of data) {
      const rawDate = transaction.transactionDate as unknown as string;
      const dateKey = rawDate?.substring(0, 10) || "Unknown";

      const existing = toRender.get(dateKey) || [];
      existing.push(transaction as TransactionRow);
      toRender.set(dateKey, existing);
    }
    
    return toRender;
  }, [data]);

  if (!hasHydrated || !data) {
    return <LoadingScreen />;
  }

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

      {(selectedAccounts.length > 0 || selectedCategories.length > 0) && (
        <View style={styles.filterBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            <Pressable style={styles.clearAllButton} onPress={clearFilters}>
              <Text style={styles.clearAllText}>Clear All</Text>
            </Pressable>

            {selectedAccounts.map((acc) => (
              <View key={acc.id} style={styles.filterChip}>
                <Text style={styles.chipText}>{acc.name}</Text>
                <Pressable
                  onPress={() => toggleAccount(acc)}
                  style={styles.closeIcon}
                >
                  <Text style={styles.closeIconText}>✕</Text>
                </Pressable>
              </View>
            ))}

            {selectedCategories.map((cat) => (
              <View
                key={cat.id}
                style={[styles.filterChip, { backgroundColor: "#5856D6" }]}
              >
                <Text style={styles.chipText}>{cat.name}</Text>
                <Pressable
                  onPress={() => toggleCategory(cat)}
                  style={styles.closeIcon}
                >
                  <Text style={styles.closeIconText}>✕</Text>
                </Pressable>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      <ScrollView style={styles.container}>
        {Array.from(groupedTransactions.entries()).map(([key, value]) => (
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
        {data.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              No transactions found for this period.
            </Text>
          </View>
        )}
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
  filterBar: {
    backgroundColor: "#F2F2F7",
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#C6C6C8",
  },
  filterScroll: {
    paddingHorizontal: 10,
    alignItems: "center",
    gap: 8,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007AFF",
    borderRadius: 16,
    paddingLeft: 12,
    paddingRight: 8,
    paddingVertical: 4,
  },
  chipText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
  },
  closeIcon: {
    marginLeft: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  closeIconText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "bold",
  },
  clearAllButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  clearAllText: {
    color: "#FF3B30",
    fontSize: 12,
    fontWeight: "bold",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    paddingVertical: 60,
  },

  emptyText: {
    fontSize: 16,
    color: "#8E8E93",
    textAlign: "center",
    lineHeight: 22,
    fontWeight: "400",
  },
});

import { globalStyles } from "@/assets/styles/globalStyles";
import { SavingsCard } from "@/components/Accounts/SavingsCard";
import TabController from "@/components/TabController";
import { CURRENCY } from "@/constants/General";
import { accounts } from "@/db/schema";
import { useAccountStore } from "@/helper/store/useAccountStore";
import { formatAmount, toTitleCase } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import { useSheetActions } from "@/hooks/useSheetAction";
import { AccountType } from "@/types/AccountTypes";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { Archive, ChevronDown, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import "react-native-get-random-values";

export default function AccountScreen() {
  const db = useDatabase();
  const { data } = useLiveQuery(db.select().from(accounts));
  const { openAccountMenu } = useSheetActions();
  const { updateField, activeTab, setActiveTab } = useAccountStore();
  const [showArchived, setShowArchived] = useState(false);

  const renderNormalRow = (item: any, isLast: boolean, isDebt: boolean) => {
    const amount = isDebt ? item.owed : item.balance;
    const isNegative = isDebt ? amount > 0 : amount < 0;

    const colorStyle = isNegative
      ? globalStyles.negativeBalanceColor
      : globalStyles.positiveBalanceColor;

    return (
      <View key={item.id}>
        <Pressable
          onPress={() => openAccountMenu(item)}
          style={({ pressed }) => [
            styles.row,
            { backgroundColor: pressed ? "#F8FAFC" : "transparent" },
          ]}
        >
          <View style={styles.leftContent}>
            <Text style={styles.accountName}>{item.name}</Text>
          </View>
          <View style={styles.rightContent}>
            <Text
              style={[
                styles.amountText,
                amount === 0 ? globalStyles.neutralBalanceColor : colorStyle,
              ]}
            >{`${CURRENCY}${formatAmount(amount || 0)}`}</Text>
            <ChevronRight size={14} color="#CBD5E1" style={{ marginLeft: 6 }} />
          </View>
        </Pressable>
        {!isLast && <View style={styles.divider} />}
      </View>
    );
  };

  const renderAccounts = (type: AccountType) => {
    const isSavings = type === AccountType.savings;
    const isDebt = type === AccountType.debt;

    const allOfCurrentType =
      data?.filter((account) => account.account_type === type) || [];
    const toRender = allOfCurrentType.filter((a) => !a.is_archive);
    const archivedToRender = allOfCurrentType.filter((a) => a.is_archive);

    const totalValue = toRender.reduce(
      (sum, item) => sum + (isDebt ? item.owed || 0 : item.balance || 0),
      0,
    );

    return (
      <View style={styles.section}>
        <View style={styles.headerRow}>
          <Text style={styles.typeTitle}>{toTitleCase(type)}</Text>
          <Text
            style={[
              styles.sectionTotal,
              isDebt && totalValue > 0
                ? globalStyles.neutralBalanceColor
                : styles.mainTextColor,
            ]}
          >
            {`${CURRENCY}${formatAmount(totalValue)}`}
          </Text>
        </View>

        {isSavings ? (
          <View style={styles.savingsGrid}>
            {toRender.map((item, index) => (
              <SavingsCard
                key={item.id}
                item={item}
                index={index}
                onPress={() => openAccountMenu(item)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.group}>
            {toRender.length > 0 ? (
              toRender.map((item, index) =>
                renderNormalRow(item, index === toRender.length - 1, isDebt),
              )
            ) : (
              <View style={styles.emptyState}>
                <Text
                  style={globalStyles.neutralBalanceColor}
                >{`No accounts found`}</Text>
              </View>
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
              <View style={[styles.group, globalStyles.archiveGroup]}>
                {archivedToRender.map((item, index) =>
                  renderNormalRow(
                    item,
                    index === archivedToRender.length - 1,
                    isDebt,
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
      <TabController
        tabs={[AccountType.regular, AccountType.savings, AccountType.debt]}
        activeTab={activeTab}
        onChange={(type) => {
          updateField("account_type", type);
          setActiveTab(type);
        }}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderAccounts(activeTab)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  parent: { flex: 1, backgroundColor: "#FDFCFE" },
  container: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  section: { marginTop: 10 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  typeTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  sectionTotal: { fontSize: 26, fontWeight: "800", color: "#1E293B" },

  savingsGrid: { paddingHorizontal: 16 },

  group: {
    backgroundColor: "white",
    marginHorizontal: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  leftContent: { flex: 1 },
  rightContent: { flexDirection: "row", alignItems: "center" },
  accountName: { fontSize: 16, fontWeight: "600", color: "#475569" },
  amountText: { fontSize: 16, fontWeight: "700" },
  divider: { height: 1, backgroundColor: "#F1F5F9", marginLeft: 20 },
  emptyState: { padding: 40, alignItems: "center" },
  mainTextColor: { color: "#1E293B" },
});

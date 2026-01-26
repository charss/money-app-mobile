import React, { useEffect, useRef, useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { and, eq, ne } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";

import { categories, accounts } from "@/db/schema";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import useDatabase from "@/hooks/useDatabase";
import { CategoryTypes } from "@/types/CategoryTypes";
import { AccountType } from "@/types/AccountTypes";

interface TransferAccount {
  id: string;
  categoryName: string;
  balance: number;
  categoryType: CategoryTypes;
  accountType: AccountType;
  transferAccId: string;
}

export default function TransferSelectionModal() {
  const db = useDatabase();
  const modalRef = useRef<BottomSheetModal>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const { modalPayload, isModalOpen, closeModal } = useBottomSheetStore();
  const activeCategory = useTransactionStore((state) => state.category);
  const activeAccount = useTransactionStore((state) => state.account);
  const setCategory = useTransactionStore((state) => state.setCategory);

  const { data } = useLiveQuery(
    db
      .select({
        id: categories.id,
        categoryName: categories.name,
        balance: accounts.balance,
        categoryType: categories.type,
        accountType: accounts.account_type,
        transferAccId: categories.transfer_acc_id,
      })
      .from(categories)
      .innerJoin(accounts, eq(categories.transfer_acc_id, accounts.id))
      .where(
        and(
          eq(categories.type, "transfer" as CategoryTypes),
          activeAccount?.id
            ? ne(categories.transfer_acc_id, activeAccount.id)
            : undefined,
        ),
      ),
    [activeAccount?.id],
  );

  const groupedData = useMemo(() => {
    if (!data) return [];

    const order: Record<string, number> = {
      [AccountType.regular]: 1,
      [AccountType.savings]: 2,
      [AccountType.debt]: 3,
    };

    const groups: Record<string, TransferAccount[]> = {};

    data.forEach((item) => {
      if (activeAccount && item.id === activeAccount.id) return;

      const type = item.accountType || "Other";
      if (!groups[type]) groups[type] = [];
      groups[type].push(item as unknown as TransferAccount);
    });

    return Object.entries(groups).sort(([typeA], [typeB]) => {
      const weightA = order[typeA] || 99;
      const weightB = order[typeB] || 99;
      return weightA - weightB;
    });
  }, [data, activeAccount?.id]);

  const animationConfig = useMemo(() => ({ duration: 250 }), []);

  useEffect(() => {
    if (isModalOpen && modalPayload.type === "TRANSFER_SELECTION")
      modalRef.current?.present();
    else modalRef.current?.dismiss();
  }, [isModalOpen, modalPayload.type]);

  const handleSelect = (item: TransferAccount) => {
    if (isProcessing) return;
    setIsProcessing(true);

    setCategory({
      id: item.id,
      name: item.categoryName,
      type: item.categoryType,
      transferAccId: item.transferAccId,
    });

    modalRef.current?.dismiss();
    setTimeout(() => setIsProcessing(false), 500);
  };

  const renderBackdrop = React.useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.4}
        pressBehavior="close"
      />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={modalRef}
      snapPoints={["60%"]}
      stackBehavior="push"
      backdropComponent={renderBackdrop}
      enableDynamicSizing={false}
      onDismiss={closeModal}
      animationConfigs={animationConfig}
      handleIndicatorStyle={styles.indicator}
      backgroundStyle={styles.sheetBackground}
    >
      <BottomSheetScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Destination Account</Text>
          <Text style={styles.headerSubtitle}>Where is the money going?</Text>
        </View>

        {groupedData.map(([type, items]) => (
          <View key={type} style={styles.section}>
            <View style={styles.sectionHeaderContainer}>
              <Text style={styles.sectionHeader}>{type}</Text>
              <View style={styles.headerLine} />
            </View>

            <View style={styles.list}>
              {items.map((item) => {
                const getIcon = () => {
                  switch (item.accountType) {
                    case AccountType.savings:
                      return "leaf-outline";
                    case AccountType.debt:
                      return "card-outline";
                    default:
                      return "wallet-outline";
                  }
                };

                const isSelected = activeCategory?.id === item.id;
                const isDisabled = activeAccount?.id === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handleSelect(item)}
                    style={({ pressed }) => [
                      styles.accountCard,
                      isSelected && styles.selectedCard,
                      isDisabled && { opacity: 0.3 },
                      pressed && !isDisabled && styles.cardPressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.iconCircle,
                        isSelected && styles.selectedIconCircle,
                      ]}
                    >
                      <Ionicons
                        name={getIcon()}
                        size={22}
                        color={isSelected ? "white" : "#64748B"}
                      />
                    </View>

                    <View style={styles.infoContainer}>
                      <Text
                        style={[
                          styles.accountName,
                          isSelected && styles.selectedText,
                        ]}
                      >
                        {item.categoryName}
                      </Text>
                      <Text
                        style={[
                          styles.balanceText,
                          isSelected && styles.selectedSubText,
                        ]}
                      >
                        {item.accountType === AccountType.debt
                          ? "Owed: "
                          : "Balance: "}
                        $
                        {Math.abs(item.balance).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                        })}
                      </Text>
                    </View>

                    {isSelected ? (
                      <Ionicons
                        name="checkmark-circle"
                        size={24}
                        color="#3B82F6"
                      />
                    ) : (
                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color="#CBD5E1"
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    borderRadius: 30,
    backgroundColor: "#FFFFFF",
  },
  indicator: {
    backgroundColor: "#E2E8F0",
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
    marginTop: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeaderContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: "800",
    color: "#94A3B8",
    textTransform: "uppercase",
    marginRight: 10,
    letterSpacing: 0.5,
  },
  headerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#F1F5F9",
  },
  list: {
    gap: 10,
  },
  accountCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  selectedCard: {
    backgroundColor: "#EFF6FF",
    borderColor: "#3B82F6",
  },
  cardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  selectedIconCircle: {
    backgroundColor: "#3B82F6",
  },
  infoContainer: {
    flex: 1,
  },
  accountName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#334155",
  },
  balanceText: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 1,
    fontWeight: "600",
  },
  selectedText: {
    color: "#1E40AF",
  },
  selectedSubText: {
    color: "#60A5FA",
  },
});

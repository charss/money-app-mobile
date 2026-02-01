import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { CURRENCY } from "@/constants/General";
import { Accounts, accounts } from "@/db/schema";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { formatAmount } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import { globalStyles } from "@/assets/styles/globalStyles";

const CATEGORY_ORDER = ["Regular", "Savings", "Debt"];

export default function AccountsSelectionModal() {
  const db = useDatabase();
  const modalRef = useRef<BottomSheetModal>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { modalPayload, isModalOpen, closeModal } = useBottomSheetStore();

  const activeAccount = useTransactionStore((state) => state.account);
  const setAccount = useTransactionStore((state) => state.setAccount);

  const { data } = useLiveQuery(db.select().from(accounts));

  const grouped = useMemo(() => {
    return (data || []).reduce(
      (acc, obj) => {
        const type = obj.account_type || "Regular";
        const key = type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();
        if (!acc[key]) acc[key] = [];
        acc[key].push(obj);
        return acc;
      },
      {} as Record<string, typeof data>,
    );
  }, [data]);

  const sortedGroupKeys = useMemo(() => {
    const keys = Object.keys(grouped);
    const orderedKeys = CATEGORY_ORDER.filter((orderKey) =>
      keys.includes(orderKey),
    );
    const otherKeys = keys.filter((k) => !CATEGORY_ORDER.includes(k)).sort();
    return [...orderedKeys, ...otherKeys];
  }, [grouped]);

  const animationConfig = useMemo(() => ({ duration: 250 }), []);

  useEffect(() => {
    if (isModalOpen && modalPayload.type === "ACCOUNT_SELECTION")
      modalRef.current?.present();
    else modalRef.current?.dismiss();
  }, [isModalOpen, modalPayload.type]);

  const handleSelect = async (item: Accounts) => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      setAccount(item);
      modalRef.current?.dismiss();
    } finally {
      setTimeout(() => setIsProcessing(false), 500);
    }
  };

  const renderBackdrop = useCallback(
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
          <Text style={styles.headerTitle}>Select Account</Text>
          <Text style={styles.headerSubtitle}>
            Where is the money coming from?
          </Text>
        </View>

        {sortedGroupKeys.map((groupType) => (
          <View key={groupType} style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons
                name={
                  groupType === "Savings"
                    ? "leaf-outline"
                    : groupType === "Debt"
                      ? "alert-circle-outline"
                      : "layers-outline"
                }
                size={14}
                color="#94a3b8"
              />
              <Text style={styles.sectionHeader}>
                {groupType.toUpperCase()}
              </Text>
            </View>

            <View style={styles.grid}>
              {grouped[groupType].map((item) => {
                const isNegative = item.balance < 0;
                const isSelected = activeAccount?.id === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handleSelect(item)}
                    style={({ pressed }) => [
                      styles.accountCard,
                      isSelected && styles.selectedCard,
                      pressed && styles.cardPressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.iconCircle,
                        isSelected && styles.selectedIconCircle,
                      ]}
                    >
                      <Ionicons
                        name={isSelected ? "checkmark" : "wallet-outline"}
                        size={16}
                        color={isSelected ? "white" : "#3b82f6"}
                      />
                    </View>

                    <View style={styles.accountInfo}>
                      <Text
                        style={[
                          styles.accountName,
                          isSelected && styles.selectedText,
                        ]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {item.name}
                      </Text>
                      <Text
                        style={[
                          styles.accountBalance,
                          isNegative && globalStyles.negativeBalanceColor,
                          isSelected && !isNegative && styles.selectedBalance,
                        ]}
                        numberOfLines={1}
                      >
                        {CURRENCY}
                        {formatAmount(item.balance)}
                      </Text>
                    </View>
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
    borderRadius: 35,
    backgroundColor: "#FFFFFF",
  },
  indicator: { backgroundColor: "#E2E8F0", width: 40 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  header: { marginBottom: 20, marginTop: 10 },
  headerTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: -0.5,
  },
  headerSubtitle: { fontSize: 13, color: "#64748B", fontWeight: "500" },
  section: { marginBottom: 24 },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  sectionHeader: {
    fontSize: 10,
    fontWeight: "800",
    color: "#94A3B8",
    letterSpacing: 1,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  accountCard: {
    width: "48.5%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 18,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  selectedCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#3B82F6",
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardPressed: { opacity: 0.9, transform: [{ scale: 0.97 }] },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  selectedIconCircle: {
    backgroundColor: "#3B82F6",
    borderColor: "#3B82F6",
  },
  accountInfo: {
    flex: 1,
    justifyContent: "center",
  },
  accountName: { fontSize: 16, fontWeight: "600", color: "#334155" },
  selectedText: { color: "#0F172A" },
  accountBalance: { fontSize: 15, fontWeight: "600", color: "#64748B" },
  selectedBalance: { color: "#3B82F6", fontWeight: "700" },
});

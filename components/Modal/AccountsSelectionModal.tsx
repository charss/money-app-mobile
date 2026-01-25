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
        const key = obj.account_type || "Regular";
        if (!acc[key]) acc[key] = [];
        acc[key].push(obj);
        return acc;
      },
      {} as Record<string, typeof data>,
    );
  }, [data]);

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

        {Object.keys(grouped).map((groupType) => (
          <View key={groupType} style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="layers-outline" size={14} color="#94a3b8" />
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
                        size={20}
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
                      >
                        {item.name}
                      </Text>
                      <Text
                        style={[
                          styles.accountBalance,
                          isNegative && styles.negativeBalance,
                          isSelected && !isNegative && styles.selectedBalance,
                        ]}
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
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  indicator: { backgroundColor: "#E2E8F0", width: 40 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  header: { marginBottom: 20, marginTop: 10 },
  headerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#0F172A",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
  },
  section: { marginBottom: 24 },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: "800",
    color: "#94A3B8",
    letterSpacing: 0.5,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  accountCard: {
    width: "48.5%",
    backgroundColor: "#F8FAFC",
    padding: 16,
    borderRadius: 24,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  selectedCard: {
    backgroundColor: "#EFF6FF",
    borderColor: "#3B82F6",
  },
  cardPressed: { opacity: 0.8, transform: [{ scale: 0.97 }] },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  selectedIconCircle: {
    backgroundColor: "#3B82F6",
  },
  accountInfo: { gap: 2 },
  accountName: { fontSize: 14, fontWeight: "700", color: "#334155" },
  selectedText: { color: "#1E40AF" },
  accountBalance: { fontSize: 15, fontWeight: "800", color: "#10B981" },
  selectedBalance: { color: "#059669" },
  negativeBalance: {
    color: "#EF4444",
  },
});

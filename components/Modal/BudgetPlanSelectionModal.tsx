import { MaterialCommunityIcons } from "@expo/vector-icons";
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

import { budgetPlans } from "@/db/schema";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import useDatabase from "@/hooks/useDatabase";
import { BudgetTabTypes } from "@/types/BudgetTypes";
import { toTitleCase } from "@/helper/textUtil";

export default function BudgetPlanSelectionModal() {
  const db = useDatabase();
  const modalRef = useRef<BottomSheetModal>(null);
  const [activeTab, setActiveTab] = useState<BudgetTabTypes>(BudgetTabTypes.present);
  const [isProcessing, setIsProcessing] = useState(false);
  const { modalPayload, isModalOpen, closeModal } = useBottomSheetStore();

  const activePlan = useTransactionStore((state) => state.plan);
  const setPlan = useTransactionStore((state) => state.setPlan);

  const { data } = useLiveQuery(
    db.select().from(budgetPlans).orderBy(budgetPlans.startDate),
  );

  const filteredData = useMemo(() => {
    const now = new Date();
    const plans = data || [];

    switch (activeTab) {
      case BudgetTabTypes.past:
        return plans.filter((p) => new Date(p.endDate) < now).reverse();
      case BudgetTabTypes.future:
        return plans.filter((p) => new Date(p.startDate) > now);
      case BudgetTabTypes.present:
      default:
        return plans.filter((p) => {
          const start = new Date(p.startDate);
          const end = new Date(p.endDate);
          return now >= start && now <= end;
        });
    }
  }, [data, activeTab]);

  useEffect(() => {
    if (isModalOpen && modalPayload.type === "PLAN_SELECTION") {
      const selectedPlanData = (data || []).find((p) => p.id === activePlan);

      if (selectedPlanData) {
        const now = new Date();
        const start = new Date(selectedPlanData.startDate);
        const end = new Date(selectedPlanData.endDate);

        if (end < now) setActiveTab(BudgetTabTypes.past);
        else if (start > now) setActiveTab(BudgetTabTypes.future);
        else setActiveTab(BudgetTabTypes.present);
      } else {
        setActiveTab(BudgetTabTypes.present);
      }

      modalRef.current?.present();
    } else {
      modalRef.current?.dismiss();
    }
  }, [isModalOpen, modalPayload.type, data, activePlan]);

  const handleSelect = async (planId: string | null) => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      setPlan(planId);
      modalRef.current?.dismiss();
    } finally {
      setTimeout(() => setIsProcessing(false), 200);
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
  const animationConfig = useMemo(() => ({ duration: 250 }), []);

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
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Select Budget Plan</Text>
          <Text style={styles.headerSubtitle}>
            Assign this expense to a specific plan.
          </Text>
        </View>

        <View style={styles.tabBar}>
          {Object.values(BudgetTabTypes).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tabItem,
                activeTab === tab && styles.activeTabItem,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}
              >
                {toTitleCase(tab)}
              </Text>
            </Pressable>
          ))}
        </View>

        <BottomSheetScrollView contentContainerStyle={styles.scrollContent}>
          {activeTab === BudgetTabTypes.present && (
            <View style={styles.section}>
              <Pressable
                onPress={() => handleSelect(null)}
                style={[
                  styles.planCard,
                  activePlan === null && styles.selectedCard,
                  { width: "100%" },
                ]}
              >
                <View
                  style={[
                    styles.iconCircle,
                    activePlan === null && styles.selectedIconCircle,
                  ]}
                >
                  <MaterialCommunityIcons
                    name={activePlan === null ? "check" : "auto-fix"}
                    size={18}
                    color={activePlan === null ? "white" : "#64748b"}
                  />
                </View>
                <View style={styles.planInfo}>
                  <Text
                    style={[
                      styles.planName,
                      activePlan === null && styles.selectedText,
                    ]}
                  >
                    Default (Auto-Detect)
                  </Text>
                  <Text style={styles.planDates}>
                    Based on transaction date
                  </Text>
                </View>
              </Pressable>
            </View>
          )}

          <View style={styles.grid}>
            {filteredData.length > 0 ? (
              filteredData.map((item) => {
                const isSelected = activePlan === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handleSelect(item.id)}
                    style={[styles.planCard, isSelected && styles.selectedCard]}
                  >
                    <View
                      style={[
                        styles.iconCircle,
                        isSelected && styles.selectedIconCircle,
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={isSelected ? "check" : "chart-pie"}
                        size={18}
                        color={isSelected ? "white" : "#3b82f6"}
                      />
                    </View>
                    <View style={styles.planInfo}>
                      <Text
                        style={[
                          styles.planName,
                          isSelected && styles.selectedText,
                        ]}
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>
                      <Text style={styles.planDates}>
                        {new Date(item.startDate).toLocaleDateString(
                          undefined,
                          { month: "short", day: "numeric" },
                        )}
                        {" - "}
                        {new Date(item.endDate).toLocaleDateString(
                          undefined,
                          { month: "short", day: "numeric" },
                        )}
                      </Text>
                    </View>
                  </Pressable>
                );
              })
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>
                  No {activeTab.toLowerCase()} plans found.
                </Text>
              </View>
            )}
          </View>
        </BottomSheetScrollView>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  sheetBackground: { borderRadius: 35, backgroundColor: "#FFFFFF" },
  indicator: { backgroundColor: "#E2E8F0", width: 40 },
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  header: { paddingHorizontal: 20, marginBottom: 15, marginTop: 10 },
  headerTitle: { fontSize: 22, fontWeight: "900", color: "#0F172A" },
  headerSubtitle: { fontSize: 13, color: "#64748B", fontWeight: "500" },

  tabBar: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 4,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 8,
  },
  activeTabItem: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: { fontSize: 11, fontWeight: "700", color: "#64748B" },
  activeTabText: { color: "#0F172A" },

  section: { marginBottom: 10 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  planCard: {
    width: "48.5%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingVertical: 12,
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
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  selectedIconCircle: { backgroundColor: "#3B82F6", borderColor: "#3B82F6" },
  planInfo: { flex: 1, justifyContent: "center" },
  planName: { fontSize: 14, fontWeight: "600", color: "#334155" },
  selectedText: { color: "#0F172A" },
  planDates: { fontSize: 11, color: "#94a3b8", marginTop: 1 },
  emptyState: { flex: 1, alignItems: "center", marginTop: 40, width: "100%" },
  emptyText: { color: "#94a3b8", fontSize: 13 },
});

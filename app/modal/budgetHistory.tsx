import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Alert,
} from "react-native";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { budgetPlans } from "@/db/schema";
import { desc } from "drizzle-orm";
import useDatabase from "@/hooks/useDatabase";
import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { globalStyles } from "@/assets/styles/globalStyles";
import { useState, useMemo, useEffect } from "react";
import { formatBudgetDateRange } from "@/helper/dateUtil";
import { deleteBudgetPlan } from "@/services/BudgetService";

type FilterTab = "History" | "Current" | "Upcoming";

export default function BudgetHistoryModal() {
  const db = useDatabase();
  const { selectedPlanId, setSelectedPlanId, triggerUpdate } =
    useDateBudgetStore();
  const [activeTab, setActiveTab] = useState<FilterTab>("Current");

  const { data: allPlans = [] } = useLiveQuery(
    db.select().from(budgetPlans).orderBy(desc(budgetPlans.startDate)),
  );

  useEffect(() => {
    if (selectedPlanId && allPlans.length > 0) {
      const selectedPlan = allPlans.find((p) => p.id === selectedPlanId);
      if (selectedPlan) {
        const today = new Date().toISOString().split("T")[0];
        if (selectedPlan.endDate < today) setActiveTab("History");
        else if (selectedPlan.startDate > today) setActiveTab("Upcoming");
        else setActiveTab("Current");
      }
    }
  }, [allPlans.length, selectedPlanId]);

  const filteredPlans = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    return allPlans.filter((plan) => {
      if (activeTab === "History") return plan.endDate < today;
      if (activeTab === "Upcoming") return plan.startDate > today;
      return plan.startDate <= today && plan.endDate >= today;
    });
  }, [allPlans, activeTab]);

  const handleDeletePlan = (item: any) => {
    Alert.alert("Delete Plan", `Delete "${item.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteBudgetPlan(db, item.id);
          if (item.id === selectedPlanId) setSelectedPlanId(null);
          triggerUpdate();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={[globalStyles.header, styles.headerCustom]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#333" />
        </Pressable>
        <Text style={styles.headerTitle}>Budget Plans</Text>
      </View>

      <View style={styles.tabBar}>
        {(["History", "Current", "Upcoming"] as FilterTab[]).map((tab) => (
          <Pressable
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredPlans}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isSelected = item.id === selectedPlanId;

          return (
            <Pressable
              onLongPress={() => handleDeletePlan(item)}
              onPress={() => {
                setSelectedPlanId(item.id);
                triggerUpdate();
                router.back();
              }}
              style={({ pressed }) => [
                styles.historyCard,
                isSelected && styles.selectedCard,
                pressed && { opacity: 0.8 },
              ]}
            >
              <View style={styles.cardContent}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.planName, isSelected && styles.selectedText]}
                  >
                    {item.name}
                  </Text>
                  <Text style={styles.planDates}>
                    {formatBudgetDateRange(item.startDate, item.endDate)}
                  </Text>
                </View>

                <Ionicons
                  name={isSelected ? "checkmark-circle" : "chevron-forward"}
                  size={20}
                  color={isSelected ? "#000" : "#C7C7CC"}
                />
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  headerCustom: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 17, fontWeight: "600", color: "#000" },
  backButton: { position: "absolute", left: 16 },
  tabBar: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: "#F2F2F7",
    borderRadius: 10,
    padding: 2,
  },
  tab: { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: 8 },
  activeTab: { backgroundColor: "#fff", shadowOpacity: 0.05, elevation: 1 },
  tabText: { fontSize: 13, fontWeight: "500", color: "#8E8E93" },
  activeTabText: { color: "#000", fontWeight: "600" },
  listContent: { padding: 16 },
  historyCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
  selectedCard: {
    borderColor: "#000",
    backgroundColor: "#F9F9F9",
  },
  cardContent: {
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  planName: { fontSize: 16, fontWeight: "600", color: "#000" },
  selectedText: { fontWeight: "700" },
  planDates: { fontSize: 13, color: "#8E8E93", marginTop: 2 },
});

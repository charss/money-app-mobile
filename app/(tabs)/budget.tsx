import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import { BudgetNavigator } from "@/components/Budget/BudgetNavigator";
import CategoryGroup from "@/components/Budget/CategoryGroup";
import LoadingScreen from "@/components/LoadingScreen";
import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import { useActivePlan } from "@/hooks/useActiveBudgetPlan";
import { useBudgetQuery } from "@/hooks/useBudgetQuery";
import { CategoryTypes } from "@/types/CategoryTypes";
import React, { useEffect } from "react";
import { ScrollView, View } from "react-native";

export default function BudgetScreen() {
  const { activePlan, allPlans, currentIndex, isPlansLoading } =
    useActivePlan();
  const { selectedPlanId, setSelectedPlanId } = useDateBudgetStore();

  const { data, isLoading } = useBudgetQuery(activePlan?.id ?? null);

  const handlePrev = () => {
    if (currentIndex > 0) {
      setSelectedPlanId(allPlans[currentIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (currentIndex < allPlans.length - 1) {
      setSelectedPlanId(allPlans[currentIndex + 1].id);
    }
  };

  useEffect(() => {
    if (allPlans.length > 0 && !activePlan) {
      const today = new Date().toISOString().split("T")[0];
      const current = allPlans.find(
        (p) => today >= p.startDate && today <= p.endDate,
      );
      if (current) setSelectedPlanId(current.id);
    }
  }, [allPlans, activePlan]);

  useEffect(() => {
    if (!selectedPlanId && activePlan) {
      setSelectedPlanId(activePlan.id);
    }
  }, [selectedPlanId, activePlan?.id]);

  if (isLoading || isPlansLoading) return <LoadingScreen />;

  return (
    <View style={styles.parent}>
      <BudgetNavigator
        activePlan={activePlan}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <CategoryGroup
          allCategories={data ?? []}
          categoryType={CategoryTypes.EXPENSE}
        />

        <CategoryGroup
          allCategories={data ?? []}
          categoryType={CategoryTypes.TRANSFER}
        />

        <CategoryGroup
          allCategories={data ?? []}
          categoryType={CategoryTypes.INCOME}
        />

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import { BudgetNavigator } from "@/components/Budget/BudgetNavigator";
import CategoryGroup from "@/components/Budget/CategoryGroup";
import LoadingScreen from "@/components/LoadingScreen";
import { Colors } from "@/constants/Colors";
import { CURRENCY } from "@/constants/General";
import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import { useActivePlan } from "@/hooks/useActiveBudgetPlan";
import { useBudgetQuery } from "@/hooks/useBudgetQuery";
import { CategoryTypes } from "@/types/CategoryTypes";
import React, { useEffect, useMemo } from "react";
import { ScrollView, Text, View } from "react-native";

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

  const { income, allocated } = useMemo(() => {
    if (!data) return { income: 0, allocated: 0 };

    return data.reduce(
      (acc, b) => {
        const amt = 'budgetAmount' in b ? (b.budgetAmount as number) || 0 : 0;

        if (b.type === CategoryTypes.INCOME) acc.income += amt;
        else acc.allocated += amt;

        return acc;
      },
      { income: 0, allocated: 0 },
    );
  }, [data]);

  const leftToBudget = income - allocated;
  const isOverbudget = leftToBudget < 0;
  const progress = Math.min(allocated / (income || 1), 1);

  const colorStyle = isOverbudget
    ? Colors.negativeBalance
    : Colors.positiveBalance;


  if (isLoading || isPlansLoading) return <LoadingScreen />;

  return (
    <View style={styles.parent}>
      <BudgetNavigator
        activePlan={activePlan}
        onPrev={handlePrev}
        onNext={handleNext}
      />
      <View style={styles.slimHeader}>
        <View style={styles.textColumn}>
          <Text
            style={[styles.miniLabel, isOverbudget && { color: colorStyle }]}
          >
            {isOverbudget ? "OVERBUDGET" : "LEFT TO BUDGET"}
          </Text>
          <Text style={[styles.compactAmount, { color: colorStyle }]}>
            {CURRENCY}
            {leftToBudget.toLocaleString()}
          </Text>
        </View>

        <View style={styles.progressColumn}>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${progress * 100}%`,
                  backgroundColor: colorStyle,
                },
              ]}
            />
          </View>
          <Text style={styles.tinyDetail}>
            {CURRENCY}
            {allocated.toLocaleString()} of {CURRENCY}
            {income.toLocaleString()}
          </Text>
        </View>
      </View>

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

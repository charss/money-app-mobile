import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import { cleanMath } from "@/helper/mathUtil";
import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import useDatabase from "@/hooks/useDatabase";
import { useSheetActions } from "@/hooks/useSheetAction";
import { upsertBudget } from "@/services/BudgetService";
import { BudgetQueryResult, UpsertBudgetDTO } from "@/types/BudgetTypes";
import { CategoryTypes } from "@/types/CategoryTypes";
import { useMemo } from "react";
import { View } from "react-native";
import BudgetCard from "./BudgetCard";
import BudgetHeader from "./BudgetHeader";
import UnbudgetedCard from "./UnbudgetedCard";

interface CategoryGroupProps {
  allCategories: BudgetQueryResult[];
  categoryType: string;
}

export default function CategoryGroup({
  allCategories,
  categoryType,
}: CategoryGroupProps) {
  const db = useDatabase();
  const { triggerUpdate } = useDateBudgetStore();
  const { openNumpad } = useSheetActions();

  const isPositiveFlow =
    categoryType === CategoryTypes.INCOME ||
    categoryType === CategoryTypes.TRANSFER;

  const handleAddBudget = async (
    budgetItem: BudgetQueryResult,
    budgetAmount: number,
  ) => {
    // We strictly use planId now. Month/Year are irrelevant 
    // for arbitrary date ranges (trips, mid-month cycles).
    let budgetData: UpsertBudgetDTO = {
      amount: budgetAmount,
      categoryId: budgetItem.id,
      planId: budgetItem.planId, 
      itemId: budgetItem.itemId,
      // Pass null or remove if your service allows, 
      // as the plan defines the timeframe now.
      month: 0, 
      year: 0,
    };

    try {
      await upsertBudget(db, budgetData);
      triggerUpdate();
    } catch (error) {
      console.error("Failed to save budget entry:", error);
    }
  };

  const handlePressItem = (item: BudgetQueryResult) => {
    openNumpad({
      inputTitle: item.name,
      defaultValue: item.budgetAmount || 0,
      onSubmit: (newValue: number) => handleAddBudget(item, newValue),
    });
  };

  const { allocatedCategories, unallocatedCategories, summaryTotals } =
    useMemo(() => {
      let totalBudgetedAmount = 0;
      let totalSpentAmount = 0;

      const allocated = allCategories.filter((item) => {
        if (item.type !== categoryType) return false;

        const hasActiveBudget = item.itemId !== null && item.budgetAmount !== 0;

        if (hasActiveBudget) {
          totalBudgetedAmount += item.budgetAmount;
          totalSpentAmount = cleanMath(totalSpentAmount + item.total);
          return true;
        }
        return false;
      });

      const unallocated = allCategories.filter(
        (item) =>
          item.type === categoryType &&
          (item.itemId === null || item.budgetAmount === 0),
      );

      let remainingBalance = isPositiveFlow
        ? totalSpentAmount - totalBudgetedAmount
        : totalBudgetedAmount - totalSpentAmount;

      return {
        allocatedCategories: allocated,
        unallocatedCategories: unallocated,
        summaryTotals: {
          expected: totalBudgetedAmount,
          actual: totalSpentAmount,
          remaining: cleanMath(remainingBalance),
        },
      };
    }, [allCategories, categoryType, isPositiveFlow]);

  if (allCategories.length === 0) return null;

  return (
    <View style={{ marginBottom: 10 }}>
      <BudgetHeader
        type={categoryType}
        actual={summaryTotals.actual}
        expected={summaryTotals.expected}
        remaining={summaryTotals.remaining}
      />

      <View>
        {allocatedCategories.map((item) => (
          <BudgetCard
            key={`${item.id}-${item.planId}`}
            item={item}
            onPress={() => handlePressItem(item)}
          />
        ))}
      </View>

      {unallocatedCategories.length > 0 && <View style={styles.dividerLine} />}

      <View style={styles.unbudgetedDiv}>
        {unallocatedCategories.map((item) => (
          <UnbudgetedCard
            key={`${item.id}-unallocated`}
            item={item}
            onPress={() => handlePressItem(item)}
          />
        ))}
      </View>
    </View>
  );
}
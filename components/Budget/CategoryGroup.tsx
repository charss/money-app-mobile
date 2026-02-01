import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import { NewBudget } from "@/db/schema";
import { cleanMath } from "@/helper/mathUtil";
import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import useDatabase from "@/hooks/useDatabase";
import { useSheetActions } from "@/hooks/useSheetAction";
import { newBudget } from "@/services/BudgetService";
import { BudgetQueryResult } from "@/types/BudgetTypes";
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
  const { month, year, triggerUpdate } = useDateBudgetStore();
  const isIncome = categoryType === CategoryTypes.INCOME;
  const { openNumpad } = useSheetActions();

  const handleAddBudget = async (
    budgetItem: BudgetQueryResult,
    budgetAmount: number,
  ) => {
    let toAdd: NewBudget = {
      amount: budgetAmount,
      month: month,
      year: year,
      category_id: budgetItem.id,
      prev_budget_id: budgetItem.budgetId,
    };

    newBudget(db, toAdd).then(() => {
      triggerUpdate();
    });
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
        const isMatchingType = item.type === categoryType;
        const hasActiveBudget = item.budgetId !== null && item.budgetAmount > 0;

        //! Removed first to make sure budget is displayed even with negative amount.
        // if (isMatchingType && hasActiveBudget) {
        if (isMatchingType) {
          totalBudgetedAmount += item.budgetAmount;
          totalSpentAmount = cleanMath(totalSpentAmount + item.total);
          return true;
        }
        return false;
      });

      const unallocated = allCategories.filter(
        (item) =>
          item.type === categoryType &&
          (item.budgetId === null || item.budgetAmount === 0),
      );

      let remainingBalance = isIncome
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
    }, [allCategories, categoryType, isIncome]);

  const hasNoData = allCategories.length + unallocatedCategories.length === 0;
  if (hasNoData) return null;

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
            key={item.id}
            item={item}
            onPress={() => handlePressItem(item)}
          />
        ))}
      </View>

      {unallocatedCategories.length > 0 && <View style={styles.dividerLine} />}

      <View style={styles.unbudgetedDiv}>
        {unallocatedCategories.map((item) => (
          <UnbudgetedCard
            key={item.id}
            item={item}
            onPress={() => handlePressItem(item)}
          />
        ))}
      </View>
    </View>
  );
}

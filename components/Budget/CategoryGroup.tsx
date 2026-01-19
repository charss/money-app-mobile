import { cleanMath } from "@/helper/mathUtil";
import { BudgetQueryResult } from "@/types/BudgetTypes";
import { useMemo } from "react";
import { View } from "react-native";
import BudgetHeader from "./BudgetHeader";
import BudgetCard from "./BudgetCard";
import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import UnbudgetedCard from "./UnbudgetedCard";
import { CategoryTypes } from "@/types/CategoryTypes";
import { SheetManager } from "react-native-actions-sheet";
import { NewBudget } from "@/db/schema";
import useDatabase from "@/hooks/useDatabase";
import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import { newBudget } from "@/services/BudgetService";

interface CategoryGroupProps {
  allCategories: BudgetQueryResult[];
  categoryType: string;
  onPressItem: (item: any) => void;
}

export default function CategoryGroup({
  allCategories,
  categoryType,
  onPressItem,
}: CategoryGroupProps) {
  const db = useDatabase();
  const {month, year, triggerUpdate} = useDateBudgetStore()
  const isIncome = categoryType === CategoryTypes.INCOME;

  const handleAddBudget = async (budgetItem: BudgetQueryResult, budgetAmount: number) => {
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
    SheetManager.show("numpad-sheet", {
      payload: {
        inputTitle: item.name,
        defaultValue: item.budgetAmount || 0,
        onSubmit: (newValue: number) => handleAddBudget(item, newValue)
      }
    })
  }

  const { allocatedCategories, unallocatedCategories, summaryTotals } =
    useMemo(() => {
      let totalBudgetedAmount = 0;
      let totalSpentAmount = 0;

      const allocated = allCategories.filter((item) => {
        const isMatchingType = item.type === categoryType;
        const hasActiveBudget = item.budgetId !== null && item.budgetAmount > 0;

        if (isMatchingType && hasActiveBudget) {
          totalBudgetedAmount += item.budgetAmount;
          totalSpentAmount = cleanMath(totalSpentAmount + item.total);
          return true;
        }
        return false;
      });

      const unallocated = allCategories.filter(
        (item) =>
          item.type === categoryType &&
          (item.budgetId === null || item.budgetAmount === 0)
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
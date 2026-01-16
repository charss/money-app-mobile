import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import CategoryGroup from "@/components/Budget/CategoryGroup";
import DateBarBudget from "@/components/DateBarBudget";
import { CATEGORY_TYPES } from "@/constants/General";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { useBudgetQuery } from "@/hooks/useBudgetQuery";
import { BudgetQueryResult } from "@/types/BudgetTypes";
import { ScrollView, View } from "react-native";

import { SheetManager } from "react-native-actions-sheet";

export default function BudgetScreen() {
  const { data } = useBudgetQuery();
  const setCategory = useTransactionStore((state) => state.setCategory);

  const handlePress = (item: BudgetQueryResult) => {
    setCategory(item);
    SheetManager.show("budget-sheet", {
      payload: {
        categoryId: item.id,
        name: item.name,
        budgetAmount: item.budgetAmount,
        budgetId: item.budgetId,
      },
    });
  };

  return (
    <View style={styles.parent}>
      <DateBarBudget />
      <ScrollView style={styles.scrollContainer}>
        <CategoryGroup
          allCategories={data ?? []}
          categoryType={CATEGORY_TYPES.EXPENSE}
          onPressItem={handlePress}
        ></CategoryGroup>
        <CategoryGroup
          allCategories={data ?? []}
          categoryType={CATEGORY_TYPES.INCOME}
          onPressItem={handlePress}
        ></CategoryGroup>
      </ScrollView>
    </View>
  );
}

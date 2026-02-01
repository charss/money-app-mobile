import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import CategoryGroup from "@/components/Budget/CategoryGroup";
import DateBarBudget from "@/components/DateBarBudget";
import { useBudgetQuery } from "@/hooks/useBudgetQuery";
import { CategoryTypes } from "@/types/CategoryTypes";
import { ScrollView, View } from "react-native";

export default function BudgetScreen() {
  const { data } = useBudgetQuery();

  return (
    <View style={styles.parent}>
      <DateBarBudget />
      <ScrollView style={styles.scrollContainer}>
        <CategoryGroup
          allCategories={data ?? []}
          categoryType={CategoryTypes.EXPENSE}
        ></CategoryGroup>
        <CategoryGroup
          allCategories={data ?? []}
          categoryType={CategoryTypes.TRANSFER}
        ></CategoryGroup>
        <CategoryGroup
          allCategories={data ?? []}
          categoryType={CategoryTypes.INCOME}
        ></CategoryGroup>
      </ScrollView>
    </View>
  );
}

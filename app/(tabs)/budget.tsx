import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import CategoryGroup from "@/components/Budget/CategoryGroup";
import DateBarBudget from "@/components/DateBarBudget";
import LoadingScreen from "@/components/LoadingScreen";
import { Colors } from "@/constants/Colors";
import { CURRENCY } from "@/constants/General";
import { useBudgetQuery } from "@/hooks/useBudgetQuery";
import { CategoryTypes } from "@/types/CategoryTypes";
import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";

export default function BudgetScreen() {
  const { data, isLoading } = useBudgetQuery();

  const { income, allocated } = useMemo(() => {
    if (!data) return { income: 0, allocated: 0 };

    return data.reduce(
      (acc, b) => {
        const amt = b.budgetAmount || 0;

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

  if (isLoading) return <LoadingScreen />;

  return (
    <View style={styles.parent}>
      <DateBarBudget />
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

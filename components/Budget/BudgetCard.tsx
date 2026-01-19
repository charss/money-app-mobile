import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import { CURRENCY } from "@/constants/General";
import { formatAmount } from "@/helper/textUtil";
import { BudgetQueryResult } from "@/types/BudgetTypes";
import { CategoryTypes } from "@/types/CategoryTypes";
import { Pressable, Text, View } from "react-native";

export default function BudgetCard({
  item,
  onPress,
}: {
  item: BudgetQueryResult;
  onPress: () => void;
}) {
  const isIncome = item.type === CategoryTypes.INCOME;

  const progressPercent =
    item.budgetAmount > 0 ? (item.total / item.budgetAmount) * 100 : 0;

  let remaining = isIncome
    ? item.total - item.budgetAmount
    : item.budgetAmount - item.total;

  const isOverBudget = !isIncome && remaining < 0;
  const isIncomeGoalMet = isIncome && remaining >= 0;

  let statusLabel = "";
  if (isIncome) {
    statusLabel = isIncomeGoalMet ? "surplus" : "to go";
  } else {
    statusLabel = isOverBudget ? "over" : "left";
  }
  const statusColor = isOverBudget
    ? "#E57373"
    : isIncomeGoalMet && isIncome
    ? "#4CAF50"
    : "#666";
  const barColor = isOverBudget ? "#E57373" : isIncome ? "#4CAF50" : "#5C6BC0";

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: pressed ? "#F9F9F9" : "white" },
      ]}
    >
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={styles.iconPlaceholder} />
          <View style={styles.headerTextContainer}>
            <View style={styles.titleRow}>
              <Text style={styles.categoryName}>{item.name}</Text>
              <Text
                style={styles.totalAmountText}
              >{`${CURRENCY}${formatAmount(item.budgetAmount)}`}</Text>
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
              <Text style={styles.spentSubText}>
                {`${CURRENCY}${formatAmount(item.total)} ${isIncome ? "received" : "spent"}`}
              </Text>
              
              <Text style={[styles.spentSubText, { color: statusColor, fontWeight: "600" }]}>
                {`${CURRENCY}${formatAmount(Math.abs(remaining))} ${statusLabel}`}
              </Text>
            </View>

            <View style={styles.thinTrack}>
              <View
                style={[
                  styles.thinFill,
                  {
                    width: `${Math.min(progressPercent, 100)}%`,
                    backgroundColor: barColor,
                  },
                ]}
              />
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

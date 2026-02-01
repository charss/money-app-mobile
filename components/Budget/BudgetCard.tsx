import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import { CURRENCY } from "@/constants/General";
import { formatAmount } from "@/helper/textUtil";
import { BudgetQueryResult } from "@/types/BudgetTypes";
import { CategoryTypes } from "@/types/CategoryTypes";
import { Pressable, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function BudgetCard({
  item,
  onPress,
}: {
  item: BudgetQueryResult;
  onPress: () => void;
}) {
  const isPositiveFlow =
    item.type === CategoryTypes.INCOME || item.type === CategoryTypes.TRANSFER;

  const isSavings = item.type === CategoryTypes.TRANSFER;

  const progressPercent =
    item.budgetAmount > 0 ? (item.total / item.budgetAmount) * 100 : 0;

  let remaining = isPositiveFlow
    ? item.total - item.budgetAmount
    : item.budgetAmount - item.total;

  const isOverBudget = !isPositiveFlow && remaining < 0;
  const isGoalMet = isPositiveFlow && remaining >= 0;
  const isExactlyGoal = isGoalMet && remaining === 0;

  const statusColor = isOverBudget ? "#E57373" : isGoalMet ? "#4CAF50" : "#666";

  const getBackgroundColor = () => {
    if (isOverBudget) return "#FFF5F5";
    if (isSavings && isGoalMet) return "#F0F7FF";
    return "white";
  };

  const getAccentColor = () => {
    if (isOverBudget) return "#E57373";
    if (isSavings && isGoalMet) return "#4A90E2";
    if (isGoalMet) return "#4CAF50";
    return "transparent";
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: pressed ? "#F9F9F9" : getBackgroundColor(),
          borderLeftWidth: isOverBudget || isGoalMet ? 4 : 0,
          borderLeftColor: getAccentColor(),
        },
      ]}
    >
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={styles.iconPlaceholder}>
            {isGoalMet && (
              <MaterialCommunityIcons
                name={isSavings ? "star-circle" : "check-circle"}
                size={22}
                color={isSavings ? "#4A90E2" : "#4CAF50"}
              />
            )}
            {isOverBudget && (
              <MaterialCommunityIcons
                name="alert-circle"
                size={22}
                color="#E57373"
              />
            )}
          </View>

          <View style={styles.headerTextContainer}>
            <View style={styles.titleRow}>
              <Text
                style={[
                  styles.categoryName,
                  isSavings && isGoalMet && { color: "#2C5282" },
                ]}
              >
                {item.name}
              </Text>
              <Text style={styles.totalAmountText}>
                {`${CURRENCY}${formatAmount(item.budgetAmount)}`}
              </Text>
            </View>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 4,
              }}
            >
              <Text style={styles.spentSubText}>
                {`${CURRENCY}${formatAmount(item.total)} ${
                  isSavings ? "saved" : isPositiveFlow ? "received" : "spent"
                }`}
              </Text>

              <Text
                style={[
                  styles.spentSubText,
                  {
                    color: isSavings && isGoalMet ? "#4A90E2" : statusColor,
                    fontWeight: "800",
                  },
                ]}
              >
                {isExactlyGoal
                  ? isSavings
                    ? "GOAL REACHED"
                    : "COMPLETED"
                  : `${CURRENCY}${formatAmount(Math.abs(remaining))} ${
                      isSavings && isGoalMet
                        ? "SURPLUS"
                        : isSavings
                          ? "TO GO"
                          : isOverBudget
                            ? "OVER"
                            : "LEFT"
                    }`}
              </Text>
            </View>

            <View style={styles.thinTrack}>
              <View
                style={[
                  styles.thinFill,
                  {
                    width: `${Math.min(progressPercent, 100)}%`,
                    backgroundColor: isOverBudget
                      ? "#E57373"
                      : isSavings
                        ? "#4A90E2"
                        : "#4CAF50",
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

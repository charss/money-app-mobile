import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import { CATEGORY_TYPES, CURRENCY } from "@/constants/General";
import { formatAmount } from "@/helper/textUtil";
import { BudgetQueryResult } from "@/types/BudgetTypes";
import { Pressable, Text, View } from "react-native";

export default function BudgetCard({
  item,
  onPress,
}: {
  item: BudgetQueryResult;
  onPress: () => void;
}) {
  const progressPercent =
    item.budgetAmount > 0 ? (item.total / item.budgetAmount) * 100 : 0;

  let remaining =
    item.type === CATEGORY_TYPES.INCOME
      ? item.total - item.budgetAmount
      : item.budgetAmount - item.total;

  const isOver = remaining < 0;

  const barColor = isOver ? "#E57373" : "#5C6BC0";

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
              >{`${CURRENCY}${item.budgetAmount.toFixed(0)}`}</Text>
            </View>
            <Text style={styles.spentSubText}>{`${CURRENCY}${formatAmount(item.total)} spent`}</Text>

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

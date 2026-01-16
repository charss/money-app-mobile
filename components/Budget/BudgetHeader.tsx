import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import { CATEGORY_TYPES, CURRENCY } from "@/constants/General";
import { formatAmount } from "@/helper/textUtil";
import { Text, View } from "react-native";

export default function BudgetHeader({
  type,
  actual,
  expected,
  remaining,
}: {
  type: string;
  actual: number;
  expected: number;
  remaining: number;
}) {
  const isIncome = type === CATEGORY_TYPES.INCOME;
  
  const bgColor = isIncome ? "#699a6c" : "#c35a5a";

  return (
    <View style={[styles.typeDiv, { backgroundColor: bgColor }]}>
      <View>
        <Text style={styles.headerLabel}>{type.toUpperCase()}</Text>
        <Text style={styles.headerMainAmount}>
          {`${CURRENCY}${formatAmount(actual)}`}
        </Text>
      </View>

      <View style={{ alignItems: "flex-end" }}>
        <Text style={styles.headerRemainingValue}>
          {`${remaining < 0 ? "-" : ""}${CURRENCY}${formatAmount(Math.abs(remaining))}`}
        </Text>
        <Text style={[styles.headerLabel, { opacity: 0.85 }]}>
          {`BUDGETED: ${CURRENCY}${formatAmount(expected)}`}
        </Text>
      </View>
    </View>
  );
}
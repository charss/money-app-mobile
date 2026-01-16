import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import { CURRENCY } from "@/constants/General";
import { BudgetQueryResult } from "@/types/BudgetTypes";
import { Pressable, Text } from "react-native";

export default function UnbudgetedCard({
  item,
  onPress,
}: {
  item: BudgetQueryResult;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.unbudgetedCard,
        { backgroundColor: pressed ? "rgb(210, 230, 255)" : "white" },
      ]}
    >
      <Text style={styles.unbudgetedName} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={styles.unbudgetedTotal}>{`${CURRENCY}${item.total}`}</Text>
    </Pressable>
  );
}

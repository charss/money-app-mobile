import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import { CURRENCY } from "@/constants/General";
import { formatAmount } from "@/helper/textUtil";
import { BudgetQueryResult } from "@/types/BudgetTypes";
import { CategoryTypes } from "@/types/CategoryTypes";
import { Pressable, Text, View } from "react-native";

export default function UnbudgetedCard({
  item,
  onPress,
}: {
  item: BudgetQueryResult;
  onPress: () => void;
}) {
  const isIncome = item.type === CategoryTypes.INCOME;
  const isSavings = item.type === CategoryTypes.TRANSFER;

  const getThemeColor = () => {
    if (isIncome) return "#4CAF50";
    if (isSavings) return "#4A90E2";
    return "#64748B";
  };

  const themeColor = getThemeColor();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.unbudgetedCard,
        { 
          backgroundColor: pressed ? "rgba(0,0,0,0.05)" : "white",
          borderColor: themeColor,
          borderWidth: 1,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 12,
          paddingVertical: 6,
          borderRadius: 20,
          marginRight: 8,
          marginBottom: 8,
          elevation: 1,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 1,
        },
      ]}
    >
      <View style={{ marginRight: 6 }}>
        <Text style={[styles.unbudgetedName, { fontSize: 13, color: '#333' }]} numberOfLines={1}>
          {item.name}
        </Text>
      </View>

      <Text
        style={[
          styles.unbudgetedTotal,
          { 
            color: themeColor, 
            fontWeight: "800",
            fontSize: 13 
          },
        ]}
      >
        {`${CURRENCY}${formatAmount(item.total)}`}
      </Text>
    </Pressable>
  );
}
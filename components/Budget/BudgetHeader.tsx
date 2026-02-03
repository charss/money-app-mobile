 import { budgetStyles as styles } from "@/assets/styles/budgetStyles";
import { CURRENCY } from "@/constants/General";
import { formatAmount } from "@/helper/textUtil";
import { CategoryTypes } from "@/types/CategoryTypes";
import { Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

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
  const categoryColors: Record<string, string> = {
    [CategoryTypes.INCOME]: "#699a6c",
    [CategoryTypes.EXPENSE]: "#c35a5a",
    [CategoryTypes.TRANSFER]: "#4A90E2",
  };

  const bgColor = categoryColors[type] || "#64748B";

  const isPositiveFlow = 
    type === CategoryTypes.INCOME || 
    type === CategoryTypes.TRANSFER;

  const isSavings = type === CategoryTypes.TRANSFER;
  
  const hasGoalSet = expected > 0;
  const isExactlyGoal = hasGoalSet && remaining === 0;

  const getActualLabel = () => {
    if (isSavings) return "TOTAL SAVED";
    if (type === CategoryTypes.INCOME) return "TOTAL RECEIVED";
    return "TOTAL SPENT";
  };

  const getStatusLabel = () => {
    if (!hasGoalSet) return isSavings ? "NO TARGET SET" : "NO LIMIT SET";
    if (isExactlyGoal) return isSavings ? "GOAL REACHED" : "TARGET MET";
    
    if (isSavings) return remaining > 0 ? "SURPLUS" : "LEFT TO SAVE";
    if (type === CategoryTypes.INCOME) return remaining > 0 ? "SURPLUS" : "SHORTFALL";
    return remaining >= 0 ? "REMAINING" : "OVER BUDGET";
  };

  const getBudgetLabel = () => {
    if (type === CategoryTypes.EXPENSE) return "LIMIT";
    if (isSavings) return "TARGET";
    return "GOAL";
  };

  return (
    <View style={[styles.typeDiv, { 
      backgroundColor: bgColor, 
      flexDirection: "row", 
      justifyContent: "space-between", 
      alignItems: "center", 
      paddingVertical: 15,
      paddingHorizontal: 16 
    }]}>
      <View style={{ flex: 1.2 }}>
        <Text style={[styles.headerLabel, { fontSize: 22, fontWeight: '400', marginBottom: 10, letterSpacing: 0.5 }]}>
          {type === CategoryTypes.TRANSFER ? "SAVINGS" : type.toUpperCase()}
        </Text>
        <View>
          <Text style={[styles.headerLabel, { fontSize: 10, opacity: 0.85, marginBottom: 2 }]}>
            {getActualLabel()}
          </Text>
          <Text style={[styles.headerMainAmount, { fontSize: 28, fontWeight: '700' }]}>
            {`${CURRENCY}${formatAmount(actual)}`}
          </Text>
        </View>
      </View>

      <View style={{ alignItems: "flex-end", flex: 1 }}>
        <Text style={[styles.headerLabel, { fontSize: 10, opacity: 0.9, marginBottom: 4 }]}>
          {getStatusLabel()}
        </Text>
        
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={[styles.headerRemainingValue, { fontSize: 22, fontWeight: '700' }]}>
            {isExactlyGoal 
              ? ""
              : `${!isPositiveFlow && remaining < 0 ? "-" : ""}${CURRENCY}${formatAmount(Math.abs(remaining))}`
            }
          </Text>
          {isExactlyGoal && (
            <MaterialCommunityIcons name="check-bold" size={24} color="white" />
          )}
        </View>
        
        <View style={{ 
          height: 1, 
          backgroundColor: 'rgba(255,255,255,0.4)', 
          width: '80%', 
          marginVertical: 8 
        }} />
        
        <Text style={[styles.headerLabel, { opacity: 0.9, fontSize: 11, fontWeight: '600' }]}>
          {`${getBudgetLabel()}: ${CURRENCY}${formatAmount(expected)}`}
        </Text>
      </View>
    </View>
  );
}
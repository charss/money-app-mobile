import useTransactionStore from "@/helper/store/useTransactionStore";
import { useSheetActions } from "@/hooks/useSheetAction";
import { CategoryTypes } from "@/types/CategoryTypes";
import { ChevronDown, CreditCard, Utensils } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function TopArea({ isMenu = false }) {
  const account = useTransactionStore((state) => state.account);
  const category = useTransactionStore((state) => state.category);
  const { type } = useTransactionStore();
  const {
    openAccountsSelection,
    openCategoriesSelection,
    openNewTransaction,
    openTransferSelection,
  } = useSheetActions();

  const isIncome = category?.type === CategoryTypes.INCOME;
  const isSystem = category?.type === CategoryTypes.SYSTEM;

  const handlePress = (type: string) => {
    if (isMenu) openNewTransaction({isEdit: true});

    if (type === "account") openAccountsSelection();
    else if (type === "category") openCategoriesSelection();
    else if (type === "transfer") openTransferSelection();
  };

  const Pill = ({ type, name, icon: Icon, color }: any) => (
    <Pressable
      onPress={() => handlePress(type)}
      style={({ pressed }) => [
        styles.topAreaPill,
        { backgroundColor: color, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <View style={styles.pillGroup}>
        <Icon size={18} color="white" strokeWidth={2} />
        <Text style={styles.pillText} numberOfLines={1}>
          {name || "-"}
        </Text>
      </View>
      {!isSystem && <ChevronDown size={16} color="white" strokeWidth={2} />}
    </Pressable>
  );

  return (
    <View style={styles.topArea}>
      {isIncome || isSystem ? (
        <>
          <Pill
            type="category"
            name={isSystem ? "System" : category?.name}
            icon={Utensils}
            color="#dea059"
          />
          <Pill
            type="account"
            name={account?.name}
            icon={CreditCard}
            color="#5489de"
          />
        </>
      ) : (
        <>
          <Pill
            type="account"
            name={account?.name}
            icon={CreditCard}
            color="#5489de"
          />
          <Pill
            type={type === "transfer" ? "transfer" : "category"}
            name={category?.name}
            icon={Utensils}
            color="#dea059"
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topArea: {
    flexDirection: "row",
    width: "100%",
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 5,
    gap: 12,
  },
  topAreaPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  pillGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  pillText: {
    fontSize: 15,
    fontWeight: "600",
    color: "white",
    flexShrink: 1,
  },
});

import useTransactionStore from "@/helper/store/useTransactionStore";
import { useSheetActions } from "@/hooks/useSheetAction";
import { CategoryTypes } from "@/types/CategoryTypes";
import {
  CreditCard,
  Utensils,
  ArrowRightLeft,
  ChevronRight,
} from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function TopArea({ isMenu = false }) {
  const account = useTransactionStore((state) => state.account);
  const category = useTransactionStore((state) => state.category);
  const { type } = useTransactionStore();
  const {
    openAccountsSelection,
    openCategoriesSelection,
    openTransferSelection,
    openNewTransaction,
  } = useSheetActions();

  const isIncome = category?.type === CategoryTypes.INCOME;
  const isSystem = category?.type === CategoryTypes.SYSTEM;

  const isReversed = isIncome || isSystem;

  const handlePress = (pillType: string) => {
    if (isMenu) openNewTransaction({ isEdit: true });

    if (pillType === "account") openAccountsSelection();
    else if (pillType === "category") openCategoriesSelection();
    else if (pillType === "transfer") openTransferSelection();
  };

  const AccountNode = (
    <Pressable onPress={() => handlePress("account")} style={styles.node}>
      <View style={[styles.iconCircle, { backgroundColor: "#4361EE" }]}>
        <CreditCard size={18} color="white" strokeWidth={2.5} />
      </View>
      <View style={styles.textStack}>
        <Text style={styles.label}>
          {isReversed ? "DESTINATION" : "SOURCE"}
        </Text>
        <Text style={styles.value} numberOfLines={1} ellipsizeMode="tail">
          {account?.name || "Select Account"}
        </Text>
      </View>
      <ChevronRight size={14} color="#CBD5E1" strokeWidth={3} />
    </Pressable>
  );

  const CategoryNode = (
    <Pressable
      onPress={() => {
        handlePress(type === "transfer" ? "transfer" : "category");
      }}
      style={styles.node}
    >
      <View style={[styles.iconCircle, { backgroundColor: "#F77F00" }]}>
        {type === "transfer" ? (
          <ArrowRightLeft size={18} color="white" />
        ) : (
          <Utensils size={18} color="white" />
        )}
      </View>
      <View style={styles.textStack}>
        <Text style={styles.label}>
          {type === "transfer"
            ? "DESTINATION"
            : isReversed
              ? "SOURCE"
              : "CATEGORY"}
        </Text>
        <Text style={styles.value} numberOfLines={1} ellipsizeMode="tail">
          {isSystem
            ? "System"
            : category?.name ||
              (type === "transfer" ? "Select Account" : "Select Category")}
        </Text>
      </View>
      <ChevronRight size={14} color="#CBD5E1" strokeWidth={3} />
    </Pressable>
  );

  return (
    <View style={styles.outerWrapper}>
      <View style={styles.integratedContainer}>
        <View style={styles.pathSpine}>
          <View
            style={[
              styles.dot,
              { backgroundColor: isReversed ? "#F77F00" : "#4361EE" },
            ]}
          />
          <View style={styles.line} />
          <View
            style={[
              styles.arrowHead,
              { borderTopColor: isReversed ? "#4361EE" : "#F77F00" },
            ]}
          />
        </View>

        <View style={styles.content}>
          {isReversed ? (
            <>
              {CategoryNode}
              <View style={styles.spacer} />
              {AccountNode}
            </>
          ) : (
            <>
              {AccountNode}
              <View style={styles.spacer} />
              {CategoryNode}
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    paddingHorizontal: 16,
    paddingTop: 8,
    width: "100%",
  },
  integratedContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "rgba(241, 245, 249, 0.5)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(226, 232, 240, 0.8)",
  },
  pathSpine: {
    alignItems: "center",
    justifyContent: "center",
    width: 24,
    marginRight: 12,
  },
  line: {
    width: 2,
    height: 30,
    backgroundColor: "#CBD5E1",
    borderRadius: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginBottom: 4,
  },
  arrowHead: {
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderTopWidth: 5,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    marginTop: 4,
  },
  content: {
    flex: 1,
  },
  node: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  textStack: {
    flex: 1,
    justifyContent: "center",
  },
  label: {
    fontSize: 9,
    fontWeight: "300",
    color: "#64748B",
    letterSpacing: 0.5,
    marginBottom: 1,
  },
  value: {
    fontSize: 16,
    fontWeight: "400",
    color: "#0F172A",
    letterSpacing: 0.9,
  },
  spacer: {
    height: 12,
  },
});

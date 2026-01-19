import useTransactionStore from "@/helper/store/useTransactionStore";
import { CategoryTypes } from "@/types/CategoryTypes";
import { ChevronDown, CreditCard, Utensils } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SheetManager } from "react-native-actions-sheet";

export default function TopArea({ isMenu = false }) {
  const account = useTransactionStore((state) => state.account);
  const category = useTransactionStore((state) => state.category);

  const isIncome = category?.type === CategoryTypes.INCOME;
  const isSystem = category?.type === CategoryTypes.SYSTEM;
  const accountPill = (
    <Pressable
      onPress={() => {
        if (isMenu) {
          SheetManager.hide("transaction-menu-sheet");
          setTimeout(() => {
            SheetManager.show("new-transaction-sheet");
            setTimeout(() => {
              SheetManager.show("accounts-drawer-sheet");
            }, 200);
          }, 190);
        } else {
          SheetManager.show("accounts-drawer-sheet");
        }
      }}
      style={({ pressed }) => [{}, styles.leftSide, styles.topAreaPill]}
    >
      <View style={styles.pillGroup}>
        <CreditCard strokeWidth={1.5} />
        <Text style={styles.pillText} numberOfLines={1}>
          {account?.name || "-"}
        </Text>
      </View>
      {!isSystem && <ChevronDown strokeWidth={1.5} />}
    </Pressable>
  );

  let categoryName = isSystem ? "System" : category?.name || "-";
  const categoryPill = (
    <Pressable
      onPress={async () => {
        if (isMenu) {
          SheetManager.hide("transaction-menu-sheet");
          setTimeout(() => {
            SheetManager.show("new-transaction-sheet");
            setTimeout(() => {
              SheetManager.show("categories-drawer-sheet");
            }, 200);
          }, 200);
        } else {
          SheetManager.show("categories-drawer-sheet");
        }
      }}
      style={({ pressed }) => [{}, styles.rightSide, styles.topAreaPill]}
    >
      <View style={styles.pillGroup}>
        <Utensils strokeWidth={1.5} />
        <Text style={styles.pillText} numberOfLines={1}>
          {categoryName}
        </Text>
      </View>
      {!isSystem && <ChevronDown strokeWidth={1.5} />}
    </Pressable>
  );

  return (
    <View style={styles.topArea}>
      {isIncome || isSystem ? (
        <>
          {categoryPill}
          {accountPill}
        </>
      ) : (
        <>
          {accountPill}
          {categoryPill}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    height: "100%",
  },
  topArea: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    width: "100%",
    padding: 10,
    paddingTop: 30,
    gap: 15,
  },
  topAreaPill: {
    flex: 1,
    width: "45%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 50,
    gap: 10,
  },
  leftSide: {
    backgroundColor: "#5489de",
  },
  rightSide: {
    backgroundColor: "#dea059",
  },
  pillGroup: {
    flex: 1,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pillText: {
    fontSize: 17,
    width: "85%",
    fontWeight: "500",
    color: "#121212",
  },
  pillIcon: {},
});

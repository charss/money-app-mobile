import { NewTransaction } from "@/db/schema";
import useTransactionStore from "@/helper/store/useTransactionStore";
import useDatabase from "@/hooks/useDatabase";
import { newTransaction } from "@/services/TransactionServices";
import { ChevronDown, CreditCard, Utensils } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ActionSheet, { SheetManager } from "react-native-actions-sheet";
import NumberPad from "../NumberPad";

export default function NewTransactionSheet() {
  const db = useDatabase();
  const account = useTransactionStore((state) => state.account);
  const category = useTransactionStore((state) => state.category);

  const handleAddTransaction = async (amount: number) => {
    if (amount === 0) {
      return;
    }

    let toAdd: NewTransaction = {
      amount: amount,
      account_id: account?.id!,
      category_id: category?.id!,
    };
    newTransaction(db, toAdd, account?.balance!);
  };

  return (
    <ActionSheet
      containerStyle={{
        height: "70%",
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        padding: 10,
      }}
      gestureEnabled={true}
    >
      <View style={styles.container}>
        <View style={styles.topArea}>
          <Pressable
            onPress={() => {
              SheetManager.show("accounts-drawer-sheet");
            }}
            style={({ pressed }) => [{}, styles.leftSide, styles.topAreaPill]}
          >
            <View style={styles.pillGroup}>
              <CreditCard strokeWidth={1.5} />
              <Text style={styles.pillText}>{account?.name || "-"}</Text>
            </View>
            <ChevronDown strokeWidth={1.5} />
          </Pressable>

          <Pressable
            onPress={async () => {
              SheetManager.show("categories-drawer-sheet");
            }}
            style={({ pressed }) => [{}, styles.rightSide, styles.topAreaPill]}
          >
            <View style={styles.pillGroup}>
              <Utensils strokeWidth={1.5} />
              <Text style={styles.pillText}>{category?.name || "-"}</Text>
            </View>
            <ChevronDown strokeWidth={1.5} />
          </Pressable>
        </View>
        <NumberPad actionDone={handleAddTransaction} />
      </View>
    </ActionSheet>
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
    width: "45%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 50,
  },
  leftSide: {
    backgroundColor: "#5489de",
  },
  rightSide: {
    backgroundColor: "#dea059",
  },
  pillGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pillText: {
    fontSize: 17,
    fontWeight: "500",
    color: "#121212",
  },
  pillIcon: {},
});

import { NewBudget, NewTransaction } from "@/db/schema";
import useTransactionStore from "@/helper/store/useTransactionStore";
import useDatabase from "@/hooks/useDatabase";
import { newTransaction } from "@/services/TransactionServices";
import { StyleSheet, View } from "react-native";
import ActionSheet, { SheetProps } from "react-native-actions-sheet";
import TopArea from "../NewTransaction/TopArea";
import NumberPad from "../NumberPad";
import { newBudget } from "@/services/BudgetService";
import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";

export default function BudgetSheet(props: SheetProps<"budget-sheet">) {
  const db = useDatabase();

  const month = useDateBudgetStore((state) => state.month);
  const year = useDateBudgetStore((state) => state.year);
  const account = useTransactionStore((state) => state.account);
  // const category = useTransactionStore((state) => state.category);
  const triggerUpdate = useDateBudgetStore((state) => state.triggerUpdate);

  const handleAddTransaction = async (amount: number) => {
    let toAdd: NewBudget = {
      amount: amount,
      month: month,
      year: year,
      category_id: props.payload?.categoryId!,
      prev_budget_id: props.payload?.budgetId,
    };

    newBudget(db, toAdd).then(() => {
      triggerUpdate();
    });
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
        <NumberPad
          actionDone={handleAddTransaction}
          inputTitle={`Budget for ${props.payload?.name}`}
          defaultInput={props.payload?.budgetAmount}
          withComments={false}
        />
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

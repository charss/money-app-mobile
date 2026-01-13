import { NewTransaction } from "@/db/schema";
import useTransactionStore from "@/helper/store/useTransactionStore";
import useDatabase from "@/hooks/useDatabase";
import {
  editTransaction,
  newTransaction,
} from "@/services/TransactionServices";
import { StyleSheet, View } from "react-native";
import ActionSheet from "react-native-actions-sheet";
import TopArea from "../NewTransaction/TopArea";
import NumberPad from "../NumberPad";

export default function NewTransactionSheet() {
  const db = useDatabase();
  const account = useTransactionStore((state) => state.account);
  const category = useTransactionStore((state) => state.category);
  const amount = useTransactionStore((state) => state.amount);
  const transactionId = useTransactionStore((state) => state.id);
  const transactionType = useTransactionStore((state) => state.type);

  const handleAddTransaction = async (amount: number) => {
    if (amount === 0) {
      return;
    }

    let toAdd: NewTransaction = {
      amount: amount,
      account_id: account?.id!,
      category_id: category?.id!,
    };

    if (transactionType === "edit") {
      editTransaction(db, transactionId!, toAdd);
    } else {
      newTransaction(db, toAdd, account?.balance!);
    }
  };

  return (
    <ActionSheet
      containerStyle={{
        minHeight: 300,
        height: "70%",
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        padding: 10,
      }}
      gestureEnabled={true}
    >
      <View style={styles.container}>
        <TopArea />
        <NumberPad
          actionDone={handleAddTransaction}
          inputTitle={category?.type!}
          defaultInput={amount}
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

import { NewTransaction } from "@/db/schema";
import useTransactionStore from "@/helper/store/useTransactionStore";
import useDatabase from "@/hooks/useDatabase";
import {
  updateTransaction,
  newTransaction,
} from "@/services/TransactionServices";
import { StyleSheet, View } from "react-native";
import ActionSheet from "react-native-actions-sheet";
import TopArea from "../NewTransaction/TopArea";
import NumberPad from "../NumberPad";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function NewTransactionSheet() {
  const insets = useSafeAreaInsets();
  const db = useDatabase();
  const account = useTransactionStore((state) => state.account);
  const category = useTransactionStore((state) => state.category);
  const amount = useTransactionStore((state) => state.amount);
  const transactionId = useTransactionStore((state) => state.id);
  const transactionType = useTransactionStore((state) => state.type);

  const handleAddTransaction = async (amount: number, description: string | null) => {
    if (amount === 0) {
      return;
    }

    let toAdd: NewTransaction = {
      amount: amount,
      description: description,
      account_id: account?.id!,
      category_id: category?.id!,
    };

    if (transactionType === "edit") {
      updateTransaction(db, transactionId!, toAdd);
    } else {
      newTransaction(db, toAdd, account?.balance!);
    }
  };

  return (
    <ActionSheet
      containerStyle={[
        styles.actionContainer,
        { paddingBottom: insets.bottom },
      ]}
      gestureEnabled={true}
      keyboardHandlerEnabled={false}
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
  actionContainer: {
    minHeight: 300,
    height: "80%",
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    padding: 10,
  },
  container: {
    alignItems: "center",
    height: "100%",
  },
});

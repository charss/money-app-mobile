import { NewTransaction } from "@/db/schema";
import { formatDateBar } from "@/helper/dateUtil";
import { useDateStore } from "@/helper/store/useDateStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import useDatabase from "@/hooks/useDatabase";
import {
  newTransaction,
  updateTransaction,
} from "@/services/TransactionServices";
import { StyleSheet, Text, View } from "react-native";
import ActionSheet from "react-native-actions-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import TopArea from "../NewTransaction/TopArea";
import NumberPad from "../NumberPad";
import { useMemo } from "react";

export default function NewTransactionSheet() {
  const insets = useSafeAreaInsets();
  const db = useDatabase();

  const account = useTransactionStore((state) => state.account);
  const category = useTransactionStore((state) => state.category);
  const amount = useTransactionStore((state) => state.amount);
  const transactionId = useTransactionStore((state) => state.id);
  const transactionType = useTransactionStore((state) => state.type);
  const { startDate } = useDateStore();

  const newTransactionDate = useMemo(() => {
    return startDate ? new Date(`${startDate}Z`) : new Date();
  }, [startDate]);

  const handleAddTransaction = async (
    inputAmount: number,
    description: string | null,
  ) => {
    if (inputAmount === 0) return;

    let toAdd: NewTransaction = {
      amount: inputAmount,
      description: description,
      account_id: account?.id!,
      category_id: category?.id!,
      transaction_date: startDate!,
    };

    if (transactionType === "edit") {
      await updateTransaction(db, transactionId!, toAdd);
    } else {
      await newTransaction(db, toAdd, account?.balance!);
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
          inputTitle={category?.type || "Transaction"}
          defaultInput={amount}
        />
      </View>
      <Text style={styles.transactionDate}>
        {formatDateBar(newTransactionDate)}
      </Text>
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
  transactionDate: {
    textAlign: "center",
    fontWeight: "600",
    marginBottom: 10,
    color: "#64748b",
  },
});

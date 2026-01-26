import { useAccountStore } from "@/helper/store/useAccountStore";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import { useDateStore } from "@/helper/store/useDateStore";
import { useFilterStore } from "@/helper/store/useFilterStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import useDatabase from "@/hooks/useDatabase";
import { useSheetActions } from "@/hooks/useSheetAction";
import { deleteAccount, getAccountById } from "@/services/AccountService";
import { AccountRow, AccountType } from "@/types/AccountTypes";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import { useRouter } from "expo-router";
import { HandCoins, ReceiptText, SquarePen, Trash2 } from "lucide-react-native";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AccountMenu() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const db = useDatabase();
  const { setAccount } = useAccountStore();
  const { toggleAccount } = useFilterStore();
  const { initializeTransfer } = useTransactionStore();
  const { payload, closeSheet } = useBottomSheetStore();
  const { openNewTransaction, openTransferSelection } = useSheetActions();
  const { startDate, endDate, dateStatus } = useDateStore();

  if (payload.type !== "ACCOUNT_MENU") return null;
  const { id, name } = payload.data;

  const handleOpenEditAccount = async () => {
    const accountFromDb = await getAccountById(db, id);
    if (!accountFromDb) return;

    const account: AccountRow = {
      id: accountFromDb.id,
      name: accountFromDb.name,
      account_type: accountFromDb.account_type as AccountType,
      balance: accountFromDb.balance,
      credit_limit: accountFromDb.credit_limit,
      owed: accountFromDb.owed,
      total_debt: accountFromDb.total_debt,
      goal: accountFromDb.goal,
      is_fave_account: accountFromDb.is_fave_account ?? false,
    };

    setAccount(account);
    closeSheet();
    router.push("/modal/editAccount");
  };

  const handleDelete = () => {
    Alert.alert("Delete Account", "Are you sure? This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteAccount(db, id).then(() => {
            closeSheet();
          });
        },
      },
    ]);
  };

  const handleTransfer = async () => {
    const accountFromDb = await getAccountById(db, id);
    if (accountFromDb === null) {
      Alert.alert("Error", `Invalid account.`);
      return;
    }

    initializeTransfer(
      {
        id: accountFromDb.id,
        name: accountFromDb.name,
        balance: accountFromDb?.balance,
      },
      { dateStatus, startDate, endDate },
    );
    openNewTransaction();

    openTransferSelection();
  };

  return (
    <BottomSheetView
      style={[styles.content, { paddingBottom: insets.bottom + 20 }]}
    >
      <View style={styles.header}>
        <Text style={styles.headerText}>{name || "Account Options"}</Text>
      </View>

      <View style={styles.container}>
        <Pressable onPress={handleOpenEditAccount} style={styles.iconButton}>
          <View style={[styles.iconCircle, { backgroundColor: "#f0f0f0" }]}>
            <SquarePen size={24} color="#333" />
          </View>
          <Text style={styles.buttonLabel}>Edit</Text>
        </Pressable>

        <Pressable
          style={styles.iconButton}
          onPress={() => {
            closeSheet();
            toggleAccount({
              id: id,
              name: name,
            });
            router.push("/(tabs)/transaction");
          }}
        >
          <View style={[styles.iconCircle, { backgroundColor: "#eef2ff" }]}>
            <ReceiptText size={24} color="#4f46e5" />
          </View>
          <Text style={styles.buttonLabel}>History</Text>
        </Pressable>

        <Pressable style={styles.iconButton} onPress={handleDelete}>
          <View style={[styles.iconCircle, { backgroundColor: "#fef2f2" }]}>
            <Trash2 size={24} color="#ef4444" />
          </View>
          <Text style={[styles.buttonLabel, { color: "#ef4444" }]}>Delete</Text>
        </Pressable>

        <Pressable style={styles.iconButton} onPress={handleTransfer}>
          <View style={[styles.iconCircle, { backgroundColor: "#ebebeb" }]}>
            <HandCoins size={24} color="#394148" />
          </View>
          <Text style={[styles.buttonLabel, { color: "#394148" }]}>
            Transfer
          </Text>
        </Pressable>
      </View>
    </BottomSheetView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#eee",
  },
  headerText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
  },
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 25,
    paddingHorizontal: 10,
  },
  iconButton: {
    alignItems: "center",
    flex: 1,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  buttonLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: "#333",
  },
});

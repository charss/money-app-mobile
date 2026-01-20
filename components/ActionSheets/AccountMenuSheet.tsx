import { useAccountStore } from "@/helper/store/useAccountStore";
import { useFilterStore } from "@/helper/store/useFilterStore";
import useDatabase from "@/hooks/useDatabase";
import { deleteAccount, getAccountById } from "@/services/AccountService";
import { AccountRow, AccountType } from "@/types/AccountTypes";
import { useRouter } from "expo-router";
import { ReceiptText, SquarePen, Trash2 } from "lucide-react-native";
import { Pressable, Text, View, StyleSheet } from "react-native";
import ActionSheet, {
  SheetManager,
  SheetProps,
} from "react-native-actions-sheet";

export default function AccountMenuSheet(
  props: SheetProps<"account-menu-sheet">,
) {
  const { setAccount } = useAccountStore();
  const { toggleAccount } = useFilterStore();
  const router = useRouter();
  const db = useDatabase();

  const handleOpenEditAccount = async () => {
    const accountFromDb = await getAccountById(db, props.payload!.id);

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

    SheetManager.hide("account-menu-sheet");
    router.push("/modal/editAccount");
  };

  return (
    <ActionSheet containerStyle={styles.actionContainer} gestureEnabled={true}>
      <View style={styles.container}>
        <Pressable onPress={handleOpenEditAccount} style={styles.iconButton}>
          <SquarePen />
          <Text>Edit</Text>
        </Pressable>
        <Pressable
          style={styles.iconButton}
          onPress={() => {
            SheetManager.hide("account-menu-sheet");
            toggleAccount({
              id: props.payload!.id,
              name: props.payload!.name,
            });
            router.push("/(tabs)/transaction");
          }}
        >
          <ReceiptText />
          <Text>Transactions</Text>
        </Pressable>
        <Pressable
          style={styles.iconButton}
          onPress={() => {
            deleteAccount(db, props.payload!.id).then(() => {
              SheetManager.hide("account-menu-sheet");
            });
          }}
        >
          <Trash2 />
          <Text>Delete</Text>
        </Pressable>
      </View>
    </ActionSheet>
  );
}
const styles = StyleSheet.create({
  actionContainer: {
    minHeight: 100,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    padding: 10,
  },
  container: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    padding: 20,
  },
  iconButton: {
    width: "auto",
    alignItems: "center",
    padding: 10,
  },
});

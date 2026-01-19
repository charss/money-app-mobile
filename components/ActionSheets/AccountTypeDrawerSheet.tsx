import { useAccountStore } from "@/helper/store/useAccountStore";
import { toTitleCase } from "@/helper/textUtil";
import { AccountType } from "@/types/AccountTypes";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ActionSheet, {
  SheetManager,
} from "react-native-actions-sheet";

export default function AccountTypeDrawerSheet() {
  const { account, updateField, changeType } = useAccountStore();

  const handleSetAccountType = (type: AccountType) => {
    updateField("account_type", type);
    changeType();
    SheetManager.hide("account-type-drawer-sheet");
  };

  return (
    <ActionSheet containerStyle={styles.actionContainer} gestureEnabled={true}>
      <View style={styles.container}>
        <Text style={styles.sheetHeader}>Account Type</Text>
        <Pressable
          style={[
            styles.accountTypeDiv,
            account.account_type === AccountType.regular && styles.activeDiv,
          ]}
          onPress={() => handleSetAccountType(AccountType.regular)}
        >
          <Text style={styles.accountType}>
            {toTitleCase(AccountType.regular)}
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.accountTypeDiv,
            account.account_type === AccountType.debt && styles.activeDiv,
          ]}
          onPress={() => handleSetAccountType(AccountType.debt)}
        >
          <Text style={styles.accountType}>
            {toTitleCase(AccountType.debt)}
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.accountTypeDiv,
            account.account_type === AccountType.savings && styles.activeDiv,
          ]}
          onPress={() => handleSetAccountType(AccountType.savings)}
        >
          <Text style={styles.accountType}>
            {toTitleCase(AccountType.savings)}
          </Text>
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
    justifyContent: "space-evenly",
    padding: 20,
    gap: 10,
  },
  sheetHeader: {
    textAlign: "center",
    fontSize: 18,
    marginBottom: 10,
  },
  accountTypeDiv: {
    borderRadius: 20,
    backgroundColor: "#e5e7eb",
    padding: 30,
  },
  activeDiv: {
    backgroundColor: "#77aff0",
  },
  accountType: {
    width: "auto",
    alignItems: "center",
    fontSize: 20,
  },
});

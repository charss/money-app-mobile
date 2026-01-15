import { NewAccount } from "@/db/schema";
import { useAccountStore } from "@/helper/store/useAccountStore";
import { toTitleCase } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import { updateAccount } from "@/services/AccountService";
import { AccountType, AccountRow } from "@/types/AccountTypes";
import { router } from "expo-router";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SheetManager } from "react-native-actions-sheet";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditAccountModal() {
  const { account, updateField, reset } = useAccountStore();
  const db = useDatabase();

  const ACCOUNT_FIELDS: Record<
    AccountType,
    { label: string; key: keyof AccountRow; inputTitle?: string }[]
  > = {
    regular: [
      {
        label: "Account Balance",
        key: "balance",
        inputTitle: "Account Balance",
      },
      {
        label: "Credit Limit",
        key: "credit_limit",
        inputTitle: "Credit Limit",
      },
    ],
    savings: [
      {
        label: "Account Balance",
        key: "balance",
        inputTitle: "Account Balance",
      },
      { label: "Goal", key: "goal", inputTitle: "Goal" },
    ],
    debt: [
      { label: "I am owed", key: "owed", inputTitle: "I am owed" },
      { label: "Total Debt", key: "total_debt", inputTitle: "Total Debt" },
    ],
  };

  const handleOpenNumpad = (key: keyof AccountRow, inputTitle?: string) => {
    if (!inputTitle) return;

    const value = account[key];

    SheetManager.show("numpad-sheet", {
      payload: {
        inputTitle,
        onSubmit: (newValue: number) => {
          updateField(key, newValue);
        },
        // input: typeof value === "number" ? value : 0, // safe fallback
      },
    });
  };

  const handleUpdateAccount = async () => {
    // TODO: UPDATING ACCOUNT SHOULD ADD TRANSACTION FOR BOOK KEEPING
    if (!account.name || !account.account_type) {
      let missing = "";
      if (!account.name && !account.account_type) missing = "name and type";
      else if (!account.name) missing = "name";
      else if (!account.account_type) missing = "type";

      Alert.alert("Error", `Invalid account. Missing ${missing}.`);
      return;
    }

    const toEdit: NewAccount = {
      name: account.name,
      account_type: account.account_type,
      balance: account.balance,
      credit_limit: account.credit_limit,
      owed: account.owed,
      total_debt: account.total_debt,
      goal: account.goal,
      is_fave_account: account.is_fave_account,
    };

    await updateAccount(db, account.id, toEdit);
    reset();
    router.back();
  };

  const renderAdditionalInfo = () => {
    const fields = ACCOUNT_FIELDS[account.account_type];
    return (
      <View style={styles.infoDiv}>
        {fields.map(({ label, key, inputTitle }) => (
          <Pressable
            key={key as string}
            // onPress={() => handleOpenNumpad(key, inputTitle)}
          >
            <Text style={[styles.inputTitle, styles.textDisabled]}>
              {label}
            </Text>
            <Text style={[styles.infoText, styles.textDisabled]}>
              {account[key]}
            </Text>
          </Pressable>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerDiv}>
        <Pressable
          onPress={() => {
            reset();
            router.back();
          }}
        >
          <Text>Cancel</Text>
        </Pressable>
        <Text style={styles.headerText}>Edit Account</Text>

        <Pressable onPress={handleUpdateAccount}>
          <Text>Update</Text>
        </Pressable>
      </View>

      <View style={styles.mainInfoDiv}>
        <TextInput
          style={styles.accountName}
          onChangeText={(text) => updateField("name", text)}
          value={account.name}
          placeholder="Name*"
        />
        <Pressable
          // onPress={async () => {
          //   SheetManager.show("account-type-drawer-sheet");
          // }}
          style={[styles.typeDiv, styles.typeDivDisabled]}
        >
          <Text style={[styles.inputTitle, styles.textDisabled]}>
            Account Type
          </Text>
          <Text style={[styles.typeText, styles.textDisabled]}>
            {toTitleCase(account.account_type)}
          </Text>
        </Pressable>
      </View>

      <View style={styles.separator} />
      <View style={styles.addtlInfoDiv}>
        <Text style={styles.addtlInfo}>Additional Info</Text>
        {renderAdditionalInfo()}
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    gap: 13,
  },
  headerDiv: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-around",
  },
  headerText: {
    fontSize: 20,
  },
  mainInfoDiv: {
    paddingHorizontal: 20,
  },
  accountName: {
    height: 40,
    fontSize: 35,
    marginTop: 10,
    marginBottom: 15,
  },
  typeDiv: {},
  inputTitle: {
    fontWeight: 200,
    fontSize: 13,
  },
  infoDiv: {
    gap: 15,
  },
  infoText: {
    fontSize: 25,
  },
  typeText: {
    marginTop: 4,
    fontSize: 25,
    fontWeight: 500,
  },
  addtlInfo: {
    fontSize: 25,
    marginBottom: 10,
  },
  addtlInfoDiv: {
    paddingHorizontal: 20,
  },
  separator: {
    height: 1.1,
    backgroundColor: "#aaaaaaff",
    marginVertical: 10,
    width: "100%",
    margin: "auto",
  },
  typeDivDisabled: {
    backgroundColor: "#f0f0f0",
    borderColor: "#ddd",
  },
  textDisabled: {
    color: "#999",
  },
});

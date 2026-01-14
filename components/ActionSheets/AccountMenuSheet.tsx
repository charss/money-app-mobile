import useDatabase from "@/hooks/useDatabase";
import { deleteAccount } from "@/services/AccountService";
import { useRouter } from "expo-router";
import { ReceiptText, SquarePen, Trash2 } from "lucide-react-native";
import { Pressable, Text, View, StyleSheet } from "react-native";
import ActionSheet, {
  SheetManager,
  SheetProps,
} from "react-native-actions-sheet";

export default function AccountMenuSheet(
  props: SheetProps<"account-menu-sheet">
) {
  const router = useRouter();
  const db = useDatabase();
  console.log(props.payload?.id);

  return (
    <ActionSheet containerStyle={styles.actionContainer} gestureEnabled={true}>
      <View style={styles.container}>
        {/* <Pressable style={styles.iconButton}>
          <SquarePen />
          <Text>Edit</Text>
        </Pressable>
        <Pressable
          style={styles.iconButton}
          onPress={() => {
            SheetManager.hide("account-menu-sheet");
            router.push("/(tabs)/transaction");
          }}
        >
          <ReceiptText />
          <Text>Transactions</Text>
        </Pressable> */}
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

import { useRouter } from "expo-router";
import { ReceiptText, SquarePen } from "lucide-react-native";
import { Pressable, Text, View, StyleSheet } from "react-native";
import ActionSheet, { SheetManager } from "react-native-actions-sheet";

export default function AccountMenuSheet() {
  const router = useRouter();

  return (
    <ActionSheet
      containerStyle={{
        height: "50%",
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        padding: 10,
      }}
      gestureEnabled={true}
    >
      <View style={styles.container}>
        <Pressable style={styles.iconButton}>
          <SquarePen />
          <Text>Edit</Text>
        </Pressable>
        <Pressable
          style={styles.iconButton}
          onPress={() => {
            console.log("CLIKING THIS");
            SheetManager.hide("account-menu-sheet");
            router.push("/(tabs)/transaction");
          }}
        >
          <ReceiptText />
          <Text>Transactions</Text>
        </Pressable>
      </View>
    </ActionSheet>
  );
}
const styles = StyleSheet.create({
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

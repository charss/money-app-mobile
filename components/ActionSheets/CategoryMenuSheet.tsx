import { useCategoryStore } from "@/helper/store/useCategoryStore";
import useDatabase from "@/hooks/useDatabase";
import { deleteCategory } from "@/services/CategoryService";
import { useRouter } from "expo-router";
import { ReceiptText, SquarePen, Trash2 } from "lucide-react-native";
import { Pressable, Text, View, StyleSheet } from "react-native";
import ActionSheet, {
  SheetManager,
  SheetProps,
} from "react-native-actions-sheet";

export default function CategoryMenuSheet() {
  const { category } = useCategoryStore();
  const router = useRouter();
  const db = useDatabase();

  const handleOpenEditCategory = async () => {
    SheetManager.hide("category-menu-sheet");
    router.push("/modal/editCategory");
  };

  return (
    <ActionSheet containerStyle={styles.actionContainer} gestureEnabled={true}>
      <View style={styles.container}>
        <Pressable onPress={handleOpenEditCategory} style={styles.iconButton}>
          <SquarePen />
          <Text>Edit</Text>
        </Pressable>
        {/* <Pressable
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
            deleteCategory(db, category.id).then(() => {
              SheetManager.hide("category-menu-sheet");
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
    // height: "50%",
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

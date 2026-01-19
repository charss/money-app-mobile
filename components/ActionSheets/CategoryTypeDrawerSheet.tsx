import { useCategoryStore } from "@/helper/store/useCategoryStore";
import { toTitleCase } from "@/helper/textUtil";
import { CategoryTypes } from "@/types/CategoryTypes";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ActionSheet, {
  SheetManager,
} from "react-native-actions-sheet";

export default function CategoryTypeDrawerSheet() {
  const { category, updateField } = useCategoryStore();

  const handleSetCategoryType = (type: CategoryTypes) => {
    updateField("type", type);
    SheetManager.hide("category-type-drawer-sheet");
  };

  return (
    <ActionSheet containerStyle={styles.actionContainer} gestureEnabled={true}>
      <View style={styles.container}>
        <Text style={styles.sheetHeader}>Account Type</Text>
        <Pressable
          style={[
            styles.accountTypeDiv,
            category.type === CategoryTypes.EXPENSE && styles.activeDiv,
          ]}
          onPress={() => handleSetCategoryType(CategoryTypes.EXPENSE)}
        >
          <Text style={styles.accountType}>
            {toTitleCase(CategoryTypes.EXPENSE)}
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.accountTypeDiv,
            category.type === CategoryTypes.INCOME && styles.activeDiv,
          ]}
          onPress={() => handleSetCategoryType(CategoryTypes.INCOME)}
        >
          <Text style={styles.accountType}>
            {toTitleCase(CategoryTypes.INCOME)}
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

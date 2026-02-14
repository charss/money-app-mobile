import CategoryForm from "@/components/Forms/CategoryForm";
import * as schema from "@/db/schema";
import { useCategoryStore } from "@/helper/store/useCategoryStore";
import { newCategory } from "@/services/CategoryService";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { router } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NewCategoryModal() {
  const { category, reset } = useCategoryStore();
  const context = useSQLiteContext();
  const db = drizzle(context, { schema });

  const handleAddCategory = async () => {
    if (!category.name || !category.type) {
      let missing = "";
      if (!category.name && !category.type) missing = "name and type";
      else if (!category.name) missing = "name";
      else if (!category.type) missing = "type";

      Alert.alert("Error", `Invalid category. Missing ${missing}.`);
      return;
    }

    await newCategory(db, {
      name: category.name,
      type: category.type,
    });
    reset();
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <CategoryForm title="New Category" onSave={handleAddCategory} />
    </SafeAreaView>
  );
}

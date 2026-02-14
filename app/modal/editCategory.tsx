import { drizzle } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import { router } from "expo-router";

import * as schema from "@/db/schema";
import { useCategoryStore } from "@/helper/store/useCategoryStore";
import { updateCategory } from "@/services/CategoryService";
import CategoryForm from "@/components/Forms/CategoryForm";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditCategoryModal() {
  const { category, reset } = useCategoryStore();
  const context = useSQLiteContext();
  const db = drizzle(context, { schema });

  const handleSave = async () => {
    if (category.id) {
      await updateCategory(db, category.id, {
        name: category.name,
        type: category.type,
        is_archive: category.isArchive
      });
    }

    reset();
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <CategoryForm title="Edit Category" onSave={handleSave} />
    </SafeAreaView>
  );
}

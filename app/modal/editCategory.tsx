import { drizzle } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import { router } from "expo-router";

import * as schema from "@/db/schema";
import { useCategoryStore } from "@/helper/store/useCategoryStore";
import { updateCategory } from "@/services/CategoryService";
import CategoryForm from "@/components/Forms/CategoryForm";

export default function EditCategoryModal() {
  const { category, reset } = useCategoryStore();
  const context = useSQLiteContext();
  const db = drizzle(context, { schema });

  const handleSave = async () => {
    if (category.id) {
      await updateCategory(db, category.id, {
        name: category.name,
        type: category.type,
      });
    }

    reset();
    router.back();
  };

  return <CategoryForm title="Edit Category" onSave={handleSave} />;
}

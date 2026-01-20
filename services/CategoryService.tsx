import * as schema from "@/db/schema";
import { CategorySyncDto } from "@/types/sync/CategorySyncDto";
import { eq } from "drizzle-orm";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { Alert } from "react-native";

export const newCategory = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  newCategory: schema.NewCategory,
) => {
  try {
    await db.insert(schema.categories).values({
      name: newCategory.name,
      type: newCategory.type,
    });
  } catch (err) {
    console.error(err);
  }
};

export const deleteCategory = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  id: string,
) => {
  try {
    await db.delete(schema.categories).where(eq(schema.categories.id, id));
  } catch (err: any) {
    if (err.message.includes("FOREIGN KEY constraint failed")) {
      Alert.alert(
        "Cannot delete category",
        "This category has transactions assigned. Please move or delete them first",
      );
    } else {
      console.error(err);
      Alert.alert("Error", "Failed to delete category.");
    }
  }
};

export const updateCategory = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  id: string,
  updates: schema.NewCategory,
) => {
  try {
    return await db
      .update(schema.categories)
      .set({
        name: updates.name,
        type: updates.type,
      })
      .where(eq(schema.categories.id, id));
  } catch (error) {
    console.error("Error updating category:", error);
    throw error;
  }
};

// export const bulkInsertCategories = async (
//   db: ExpoSQLiteDatabase<typeof schema>,
//   categories: CategorySyncDto[]
// ): Promise<void> => {
//   try {
//     await db
//       .insert(schema.categories)
//       .values(
//         categories.map((category) => {
//           let mapped = {
//             id: category.id,
//             name: category.name,
//             type: category.type,
//             transfer_acc_id: category.transferAccountId,
//             created_at: category.createdAt,
//             updated_at: category.updatedAt,
//           };
//           return mapped;
//         })
//       )
//       .returning();
//   } catch (err) {
//     console.error("Bulk insert failed:", err);
//     throw err;
//   }
// };

import * as schema from "@/db/schema";
import { eq } from "drizzle-orm";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

export const newCategory = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  newCategory: schema.NewCategory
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
  id: string
) => {
  try {
    await db.delete(schema.categories).where(eq(schema.categories.id, id));
  } catch (err) {
    console.error(err);
  }
};

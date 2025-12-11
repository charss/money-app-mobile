import { eq } from "drizzle-orm";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { SQLiteColumn, SQLiteTable } from "drizzle-orm/sqlite-core";

export async function updateLocalRecord<T>(
  table: SQLiteTable,
  idColumn: SQLiteColumn<any, any>,
  id: string,
  data: Partial<T>,
  db: ExpoSQLiteDatabase<any>
) {
  try {
    const res = await db
      .update(table)
      .set({ ...data })
      .where(eq(idColumn, id));
    console.log("Update result:", res);
  } catch (err) {
    console.error("Update failed:", err);
    throw err;
  }
}

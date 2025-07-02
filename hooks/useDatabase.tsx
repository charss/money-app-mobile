import * as schema from "@/db/schema";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useDrizzleStudio } from "expo-drizzle-studio-plugin";
import { useSQLiteContext } from "expo-sqlite";

export default function useDatabase() {
  const context = useSQLiteContext();
  const db = drizzle(context, { schema });
  useDrizzleStudio(context);
  return db;
}

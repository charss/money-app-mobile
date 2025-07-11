import { drizzle } from "drizzle-orm/expo-sqlite";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { Stack } from "expo-router";
import { openDatabaseSync, SQLiteProvider } from "expo-sqlite";
import { Suspense } from "react";
import { ActivityIndicator, useColorScheme } from "react-native";

import migrations from "@/drizzle/migrations";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { SheetProvider } from "react-native-actions-sheet";
import "./sheet";
import { useDateStore } from "@/helper/store/useDateStore";

export const DATABASE_NAME = "db.db";
const expoDb = openDatabaseSync(DATABASE_NAME);
const db = drizzle(expoDb);

export default function RootLayout() {
  const colorScheme = useColorScheme();
  useDateStore.getState().reset(); 

  const { success, error } = useMigrations(db, migrations);

  if (error) {
    console.error(error);
    return;
  }

  if (!success) {
    console.log("Migration is in progress...");
    return;
  }
  if (success) {
    console.log("Migration Success");
  }

  return (
    <Suspense fallback={<ActivityIndicator size="large" />}>
      <SQLiteProvider
        databaseName={DATABASE_NAME}
        options={{ enableChangeListener: true }}
        onInit={migrateDbIfNeeded}
        useSuspense
      >
        <ThemeProvider
          value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
          <SheetProvider>
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              {/* <Stack.Screen name="+not-found" /> */}
              <Stack.Screen
                name="modal"
                options={{
                  presentation: "modal",
                  headerShown: false,
                }}
              />
            </Stack>
          </SheetProvider>
        </ThemeProvider>
      </SQLiteProvider>
    </Suspense>
  );
}

async function migrateDbIfNeeded(db: any) {
  await db.execAsync("PRAGMA foreign_keys = ON");
}

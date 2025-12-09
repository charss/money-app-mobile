import { useAuthStore, User } from "@/helper/store/useAuthStore";
import { Stack, useRouter } from "expo-router";
import { openDatabaseSync, SQLiteProvider } from "expo-sqlite";
import { Suspense, useEffect, useState } from "react";
import { ActivityIndicator, useColorScheme, View } from "react-native";
import { useDateStore } from "@/helper/store/useDateStore";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { drizzle } from "drizzle-orm/expo-sqlite";
import migrations from "@/drizzle/migrations";
import { SheetProvider } from "react-native-actions-sheet";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import LoadingScreen from "@/components/LoadingScreen";
import * as WebBrowser from "expo-web-browser";

// --- Database Configuration ---
export const DATABASE_NAME = "db.db";
const expoDb = openDatabaseSync(DATABASE_NAME);
// The drizzle instance is created outside the component lifecycle
const db = drizzle(expoDb);

WebBrowser.maybeCompleteAuthSession();

async function migrateDbIfNeeded(db: any) {
  await db.execAsync("PRAGMA foreign_keys = ON");
}
// ------------------------------

export default function RootLayout() {
  const { user, loading, initializeAuth } = useAuthStore();
  const [ready, setReady] = useState(false);
  const colorScheme = useColorScheme();

  const { success, error } = useMigrations(db, migrations);

  // Initialize auth and set ready state
  useEffect(() => {
    initializeAuth().finally(() => setReady(true));
  }, []);

  // Reset date store on mount
  useEffect(() => {
    useDateStore.getState().reset();
  }, []);

  // Handle Migration Error
  if (error) {
    console.error("DB Migration Error:", error);
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="red" />
      </View>
    );
  }

  // Handle Initial Loading (Auth/DB Migration)
  if (!ready || loading || !success) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const renderScreens = (user: User | null) => {
    if (user)
      return <Stack.Screen name="(tabs)" options={{ headerShown: false }} />;
    else return <Stack.Screen name="(auth)" options={{ headerShown: false }} />;
  };

  return (
    <Suspense fallback={<LoadingScreen />}>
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
            <Stack screenOptions={{ headerShown: false }}>
              {renderScreens(user)}
              <Stack.Screen name="[...unmatched]" redirect />
            </Stack>
          </SheetProvider>
        </ThemeProvider>
      </SQLiteProvider>
    </Suspense>
  );
}

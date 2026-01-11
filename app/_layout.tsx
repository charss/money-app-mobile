import LoadingScreen from "@/components/LoadingScreen";
import SyncListener from "@/components/SyncListener";
import { DATABASE_NAME, db } from "@/db";
import migrations from "@/drizzle/migrations";
import { useAuthStore, User } from "@/helper/store/useAuthStore";
import { useDateStore } from "@/helper/store/useDateStore";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { Stack } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import * as WebBrowser from "expo-web-browser";
import { Suspense, useEffect, useState } from "react";
import { ActivityIndicator, useColorScheme, View } from "react-native";
import { SheetProvider } from "react-native-actions-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "./sheet"

WebBrowser.maybeCompleteAuthSession();

async function migrateDbIfNeeded(db: any) {
  await db.execAsync("PRAGMA foreign_keys = ON");
}
// ------------------------------

export default function RootLayout() {
  // const { user, loading, initializeAuth } = useAuthStore();
  // const [ready, setReady] = useState(false);
  const colorScheme = useColorScheme();

  const { success, error } = useMigrations(db, migrations);

  // Initialize auth and set ready state
  // useEffect(() => {
  //   const init = async () => {
  //     await initializeAuth();
  //     setReady(true);
  //   };
  //   init();
  // }, []);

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
  // if (!ready || loading || !success) {
  if (!success) {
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
          value={DefaultTheme}
          // value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
          <GestureHandlerRootView style={{ flex: 1 }}>
            {/* <SheetProvider>
            {user ? <SyncListener /> : null}
            <Stack screenOptions={{ headerShown: false }}>
              {renderScreens(user)}
              <Stack.Screen name="[...unmatched]" redirect />
            </Stack>
          </SheetProvider> */}
            <SheetProvider context="global">
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="[...unmatched]" redirect />
              </Stack>
            </SheetProvider>
          </GestureHandlerRootView>
        </ThemeProvider>
      </SQLiteProvider>
    </Suspense>
  );
}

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
import { Suspense, useEffect } from "react";
import { ActivityIndicator, useColorScheme, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SYSTEM_CATEGORY_ID } from "@/constants/General";
import { CategoryTypes } from "@/types/CategoryTypes";
import { accounts, budgetPlans, categories } from "@/db/schema";
import { eq, inArray, sql } from "drizzle-orm";
import { GlobalBottomSheet } from "@/components/GlobalBottomSheet";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import GlobalModalManager from "@/components/GlobalModalManager";
import { AccountType } from "@/types/AccountTypes";
import { migrateToBudgetPlanSystem } from "@/db/migrate";
import { importFromAssets } from "@/db/csvImporter";

// @ts-ignore
import accountsCsv from "../assets/data/accounts.csv";
// @ts-ignore
import categoriesCsv from "../assets/data/categories.csv";
// @ts-ignore
import transactionsCsv from "../assets/data/transactions.csv";

WebBrowser.maybeCompleteAuthSession();

async function migrateDbIfNeeded(db: any) {
  await db.execAsync("PRAGMA foreign_keys = ON");
  // await db.execAsync("DROP TABLE if EXISTS accounts");
  // await db.execAsync("DROP TABLE if EXISTS categories");
  // await db.execAsync("DROP TABLE if EXISTS transactions");
  // await db.execAsync("DROP TABLE if EXISTS budgets");
  // await db.execAsync("DROP TABLE if EXISTS friendships");
  // await db.execAsync("DROP TABLE if EXISTS operations");
  // await db.execAsync("DROP TABLE if EXISTS syncMeta");
}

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

  useEffect(() => {
    if (success) {
      const initializeAppData = async () => {
        try {
          // --- STEP 1: IMPORT CSV DATA IF DB IS EMPTY ---
          const existingAccounts = await db.select().from(accounts).limit(1);
          
          if (existingAccounts.length === 0) {
            console.log("Empty database detected. Importing CSVs...");
            await importFromAssets({
              acc: accountsCsv,
              cat: categoriesCsv,
              tra: transactionsCsv,
            });
          }

          // --- STEP 2: ENSURE REQUIRED CATEGORIES ---
          await db
            .update(categories)
            .set({ is_savings: true })
            .where(
              inArray(
                categories.transfer_acc_id,
                db
                  .select({ id: accounts.id })
                  .from(accounts)
                  .where(eq(accounts.account_type, AccountType.savings)),
              ),
            );

          await db
            .insert(categories)
            .values({
              id: SYSTEM_CATEGORY_ID,
              name: "__adjustment__",
              type: CategoryTypes.SYSTEM,
              _localOnly: false,
            })
            .onConflictDoNothing();

          // --- STEP 3: RUN BUDGET PLAN MIGRATION ---
          const existingPlans = await db
            .select({ count: sql`count(*)` })
            .from(budgetPlans);

          if (Number(existingPlans[0].count) === 0) {
            console.log("No budget plans found. Running plan migration...");
            await migrateToBudgetPlanSystem();
          }

          console.log("✅ All data initialization steps completed!");
        } catch (err) {
          console.error("Critical initialization failure:", err);
        }
      };

      initializeAppData();
    }
  }, [success]);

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
  if (!success) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }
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
            <BottomSheetModalProvider>
              {/* {user ? <SyncListener /> : null}
            <Stack screenOptions={{ headerShown: false }}>
              {renderScreens(user)}
              <Stack.Screen name="[...unmatched]" redirect />
            </Stack> */}
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="[...unmatched]" redirect />
              </Stack>
              <GlobalBottomSheet />
              <GlobalModalManager />
            </BottomSheetModalProvider>
          </GestureHandlerRootView>
        </ThemeProvider>
      </SQLiteProvider>
    </Suspense>
  );
}
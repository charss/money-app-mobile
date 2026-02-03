import LoadingScreen from "@/components/LoadingScreen";
import { useAuthStore } from "@/helper/store/useAuthStore";
import { useFilterStore } from "@/helper/store/useFilterStore";
import { Link, Redirect, Tabs } from "expo-router";
import {
  ChartPie,
  Coins,
  Filter,
  History,
  House,
  Menu,
  Plus,
  ReceiptText,
  WalletCards,
} from "lucide-react-native";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

const ICON_SIZE = 23;
export default function TabLayout() {
  const filterCount = useFilterStore(
    (state) => state.selectedAccounts.length + state.selectedCategories.length,
  );

  // const { user, loading } = useAuthStore();

  // if (!user && !loading) {
  //   return <Redirect href="/(auth)/login" />;
  // }

  // if (loading) {
  //   return <LoadingScreen />;
  // }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "green",
        headerTitleAlign: "center",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <House size={ICON_SIZE} color={color} />,
          tabBarItemStyle: { display: "none" },
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Accounts",
          tabBarIcon: ({ color }) => (
            <WalletCards size={ICON_SIZE} color={color} />
          ),
          headerRight: () => (
            <Link
              href={{ pathname: "../modal", params: { type: "newAccount" } }}
              asChild
            >
              <Pressable style={styles.headerButton} hitSlop={15}>
                <Plus color="black" />
              </Pressable>
            </Link>
          ),
        }}
      />
      <Tabs.Screen
        name="category"
        options={{
          title: "Categories",
          tabBarIcon: ({ color }) => (
            <ChartPie size={ICON_SIZE} color={color} />
          ),
          headerRight: () => (
            <Link
              href={{ pathname: "../modal", params: { type: "newCategory" } }}
              asChild
            >
              <Pressable style={styles.headerButton} hitSlop={15}>
                <Plus color="black" />
              </Pressable>
            </Link>
          ),
        }}
      />
      <Tabs.Screen
        name="action"
        options={{
          tabBarItemStyle: { display: "none" },
          tabBarButton: () => (
            <Pressable
              style={{
                alignSelf: "center",
                alignItems: "center",
                justifyContent: "center",
                aspectRatio: 1,
                height: 70,
                top: -30,
                backgroundColor: "#60af60",
                borderRadius: 100,
                borderWidth: 7,
                borderColor: "#f2f2f2",
                overflow: "hidden",
              }}
              onPress={async () => {
                // TODO: New transaction
              }}
            >
              <Plus size={30} color="white" />
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen
        name="transaction"
        options={{
          title: "Transactions",
          tabBarIcon: ({ color }) => (
            <ReceiptText size={ICON_SIZE} color={color} />
          ),
          headerRight: () => {
            return (
              <Pressable
                style={[
                  styles.headerButton,
                  filterCount > 0 && styles.pillActive,
                ]}
                onPress={() => {
                  /* Open your filter modal here */
                }}
              >
                <Filter
                  size={18}
                  color={filterCount > 0 ? "#60af60" : "black"}
                />
                {filterCount > 0 && (
                  <Text style={styles.pillText}>
                    {filterCount} {filterCount < 1 ? "Filters" : "Filter"}
                  </Text>
                )}
              </Pressable>
            );
          },
        }}
      />
      <Tabs.Screen
        name="budget"
        options={{
          title: "Budget",
          tabBarIcon: ({ color }) => <Coins size={ICON_SIZE} color={color} />,
          headerRight: () => (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingRight: 8,
              }}
            >
              <Link
                href={{
                  pathname: "../modal",
                  params: { type: "budgetHistory" },
                }}
                asChild
              >
                <Pressable style={styles.headerButton} hitSlop={15}>
                  <History color="black" size={24} />
                </Pressable>
              </Link>
              <Link
                href={{ pathname: "../modal", params: { type: "newBudget" } }}
                asChild
              >
                <Pressable style={styles.headerButton} hitSlop={15}>
                  <Plus color="black" size={24} />
                </Pressable>
              </Link>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: "More",
          headerShown: false,
          tabBarIcon: ({ color }) => <Menu color={color} size={ICON_SIZE} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    marginRight: Platform.OS === "android" ? 20 : 12,
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "transparent",
  },
  pillActive: {
    backgroundColor: "#e8f5e9",
    borderWidth: 1,
    borderColor: "#60af60",
  },
  pillText: {
    marginLeft: 6,
    color: "#60af60",
    fontSize: 13,
    fontWeight: "600",
  },
});

import LoadingScreen from "@/components/LoadingScreen";
import { useAuthStore } from "@/helper/store/useAuthStore";
import { Link, Redirect, Tabs } from "expo-router";
import {
  ChartPie,
  Coins,
  House,
  Menu,
  Plus,
  ReceiptText,
  WalletCards,
} from "lucide-react-native";
import { Platform, Pressable, StyleSheet } from "react-native";
import { SheetManager } from "react-native-actions-sheet";

const ICON_SIZE = 23;
export default function TabLayout() {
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
              <Pressable
                style={styles.headerButton}
                hitSlop={15}
              >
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
        name="_"
        options={{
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
                borderRadius: "100%",
                borderWidth: 7,
                borderColor: "#f2f2f2",
                overflow: "hidden",
              }}
              onPress={async () => {
                SheetManager.show("new-transaction-sheet");
              }}
            >
              <Plus size={30} />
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
        }}
      />
      <Tabs.Screen
        name="budget"
        options={{
          title: "Budget",
          tabBarIcon: ({ color }) => <Coins size={ICON_SIZE} color={color} />,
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
    padding: 4,
    alignItems: "center",
    justifyContent: "center",
  },
});

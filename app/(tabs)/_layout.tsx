import { Link, Tabs } from "expo-router";
import {
  ChartPie,
  House,
  Menu,
  Plus,
  ReceiptText,
  WalletCards,
} from "lucide-react-native";
import { Pressable, StyleSheet } from "react-native";
import { SheetManager } from "react-native-actions-sheet";

const ICON_SIZE = 23;
export default function TabLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: "green" }}>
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
              style={styles.headerLink}
            >
              <Plus />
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
              style={styles.headerLink}
            >
              <Plus />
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
                top: -35,
                backgroundColor: "#129453",
                borderRadius: "100%",
                borderWidth: 10,
                borderColor: "#f2f2f2",
                overflow: "hidden",
              }}
              onPress={async () => {
                SheetManager.show("new-transaction-sheet", {});
              }}
            >
              <Plus />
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
        name="more"
        options={{
          title: "More",
          tabBarIcon: ({ color }) => <Menu color={color} size={ICON_SIZE} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerLink: {
    marginRight: 7,
  },
});

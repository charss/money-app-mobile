import { saveEverythingToPhone } from "@/helper/exportUtil.native";
import { useAuthStore } from "@/helper/store/useAuthStore";
import useDatabase from "@/hooks/useDatabase";
import { SyncManager } from "@/services/online/SyncManagerClass";
import { useRouter } from "expo-router";
import {
  ChartColumn,
  ChartPie,
  Coins,
  Heart,
  ShoppingBag,
  UsersRound,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

export default function MoreScreen() {
  const db = useDatabase();
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const { user } = useAuthStore();
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const online = await SyncManager.isOnline();
      if (mounted) setIsOnline(online);
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const handleLogout = () => {
    logout(db);
    router.replace("../../../");
  };

  const handleExport = async () => {
    try {
      await saveEverythingToPhone();

      // Share one file (example: transactions)
    } catch (err) {
      console.error(err);
      Alert.alert("Export failed", "Unable to export data");
    }
  };

  let STROKE_WIDTH = 1;
  let budgetAction = {
    color: "#93bb9b",
    bgColor: "#77ab81",
    textColor: "",
    title: "Budget",
  };
  let categoryAction = {
    color: "#8badb5",
    bgColor: "#77a1ab",
    textColor: "",
    title: "Budget",
  };
  let friendsAction = {
    color: "#f3eac1",
    // bgColor: "#f1d66a",
    bgColor: "#ead375",
    textColor: "",
    title: "Friends",
  };
  let analysisAction = {
    color: "#95a0aa",
    // bgColor: "#414d5a",
    bgColor: "#73808e",
    textColor: "",
    title: "Analytics",
  };
  let buylistAction = {
    color: "#f79368ff",
    bgColor: "#cc402eff",
    textColor: "",
    title: "Buy List",
  };
  let valentineAction = {
    color: "rgb(200, 48, 91)",
    bgColor: "rgb(252, 127, 190)",
    textColor: "",
    title: "Special?",
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={["top"]}>
        <ScrollView style={styles.scrollView}>
          <View style={styles.accountDiv}>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text>{isOnline ? "Online" : "Offline"}</Text>
          </View>
          <Pressable style={styles.accountDiv} onPress={handleExport}>
            <Text>Export to CSV</Text>
          </Pressable>
          <View style={styles.buttonDiv}>
            <View style={styles.column}>
              <Pressable
                style={[
                  styles.action,
                  { backgroundColor: categoryAction.bgColor },
                ]}
                onPress={() => {
                  router.push("/(tabs)/category");
                }}
              >
                <ChartPie
                  style={styles.actionIcon}
                  size={90}
                  strokeWidth={STROKE_WIDTH}
                  color={categoryAction.color}
                />
                <Text style={styles.actionText}>Categories</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.action,
                  { backgroundColor: budgetAction.bgColor },
                ]}
                onPress={() => {
                  router.push("/(tabs)/budget");
                }}
              >
                <Coins
                  style={styles.actionIcon}
                  size={90}
                  strokeWidth={STROKE_WIDTH}
                  color={budgetAction.color}
                />
                <Text style={[styles.actionText]}>{budgetAction.title}</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.action,
                  { backgroundColor: friendsAction.bgColor },
                ]}
                onPress={() => {
                  router.push("/more/friend");
                }}
              >
                <UsersRound
                  style={styles.actionIcon}
                  size={90}
                  strokeWidth={STROKE_WIDTH}
                  color={friendsAction.color}
                />
                <Text style={styles.actionText}>{friendsAction.title}</Text>
              </Pressable>
            </View>
            <View style={styles.column}>
              <Pressable
                style={[
                  styles.action,
                  { backgroundColor: buylistAction.bgColor },
                ]}
              >
                <ShoppingBag
                  style={styles.actionIcon}
                  size={70}
                  strokeWidth={STROKE_WIDTH}
                  color={buylistAction.color}
                />
                <Text style={styles.actionText}>{buylistAction.title}</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.action,
                  { backgroundColor: valentineAction.bgColor },
                ]}
                onPress={() => {
                  router.push("/more/valentine");
                }}
              >
                <Heart
                  style={styles.actionIcon}
                  size={70}
                  strokeWidth={STROKE_WIDTH}
                  color={valentineAction.color}
                />
                <Text style={styles.actionText}>{valentineAction.title}</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.action,
                  { backgroundColor: analysisAction.bgColor },
                ]}
              >
                <ChartColumn
                  style={styles.actionIcon}
                  size={90}
                  strokeWidth={STROKE_WIDTH}
                  color={analysisAction.color}
                />
                <Text style={styles.actionText}>{analysisAction.title}</Text>
              </Pressable>
            </View>
          </View>
          {/* <View style={styles.logoutDiv}>
            <Text>*LOGOUT SECTION HERE*</Text>
            <TouchableOpacity onPress={handleLogout}>
              <Text>Logout</Text>
            </TouchableOpacity>
          </View> */}
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: StatusBar.currentHeight,
  },
  scrollView: {
    // backgroundColor: "pink",
  },
  text: {
    fontSize: 42,
    padding: 12,
  },
  accountDiv: {
    padding: 10,
    paddingTop: 20,
    paddingBottom: 20,
  },
  userName: {
    fontSize: 20,
  },
  buttonDiv: {
    flex: 3,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    padding: 10,
    justifyContent: "center",
    // alignItems: "center",
    // backgroundColor: "red",
  },
  column: {
    flex: 1,
    height: "100%",
    flexDirection: "column",
    gap: 10,
  },
  action: {
    flexGrow: 1,
    // position: "relative",
    padding: 10,
    paddingLeft: 15,
    backgroundColor: "#e3e3e3",
    borderRadius: 10,
    height: 70,
    flexDirection: "row",
    alignItems: "flex-end",
    // gap: 5,
    overflow: "hidden",
  },
  actionIcon: {
    // left: -30,
    position: "absolute",
    right: 0,
    bottom: 2,
  },
  actionText: {
    fontSize: 25,
    fontWeight: "400",
    letterSpacing: 1,
  },
  logoutDiv: {
    padding: 20,
  },
});

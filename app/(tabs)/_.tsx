import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Button, FlatList, StyleSheet, Text, View } from "react-native";

import NetInfo from "@react-native-community/netinfo";

const DATA_API = "https://jsonplaceholder.typicode.com/posts";

export default function HomeScreen() {
  const [data, setData] = useState([]);
  const [isOffline, setIsOffline] = useState(false);

  const loadData = async () => {
    // Check network status
    const netInfo = await NetInfo.fetch();
    setIsOffline(!netInfo.isConnected);
    if (netInfo.isConnected) {
      // Fetch data from API when online
      try {
        const response = await fetch(DATA_API);
        const result = await response.json();
        setData(result);

        // Cache the data for offline use
        await AsyncStorage.setItem("cachedData", JSON.stringify(result));
      } catch (error) {
        console.error("Failed to fetch data:", error);
      }
    } else {
      // Load data from AsynStorage when offline
      try {
        const cachedData = await AsyncStorage.getItem("cachedData");
        if (cachedData) {
          setData(JSON.parse(cachedData));
        }
      } catch (error) {
        console.error("Failed to load data from cache:", error);
      }
    }
  };
  useEffect(() => {
    loadData();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Offline-First App</Text>
      <Text>Status: {isOffline ? "Offline" : "Online"}</Text>

      <FlatList
        data={data}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.title}>{item.title}</Text>
          </View>
        )}
      />

      <Button title="Reload" onPress={() => loadData()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  item: {
    backgroundColor: "#f9c2ff",
    padding: 20,
    marginVertical: 8,
  },
  title: {
    fontSize: 16,
  },
});

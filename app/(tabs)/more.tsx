import * as schema from "@/db/schema";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import { Button, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  const dbContext = useSQLiteContext();
  const db = drizzle(dbContext, { schema });

  const deleteAllAccounts = async () => {
    try {
      await db.delete(schema.accounts);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <View style={styles.container}>
      <Text>THIS IS THE MORE SCREEN</Text>

      <Button title="Delete All Accounts" onPress={() => deleteAllAccounts()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

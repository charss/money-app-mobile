import * as schema from "@/db/schema";
import useDatabase from "@/hooks/useDatabase";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";

import { SheetManager } from "react-native-actions-sheet";

export default function CategoryScreen() {
  const db = useDatabase();

  const { data } = useLiveQuery(db.select().from(schema.categories));
  const toRender = data.filter((x) => x.type !== 'transfer')

  return (
    <View style={styles.container}>
      <FlatList
        data={toRender}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            onPress={async () => {
              SheetManager.show("new-transaction-sheet");
            }}
            style={({ pressed }) => [
              {
                backgroundColor: pressed ? "rgb(210, 230, 255)" : "white",
              },
            ]}
          >
            <View style={styles.categoryCard}>
              <Text style={styles.categoryName}>{item.name}</Text>
              <Text>*BALANCE HERE*</Text>

              {/* <Button
              title="Delete"
              onPress={() => deleteCategory(db, item.id)}
            /> */}
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 10,
  },
  categoryCard: {
    flexDirection: "row",
    alignContent: "center",
    alignItems: "center",
    borderWidth: 1,
    justifyContent: "space-between",
  },
  categoryName: {
    fontSize: 18,
  },
});

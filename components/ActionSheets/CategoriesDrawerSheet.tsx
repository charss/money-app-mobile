import useDatabase from "@/hooks/useDatabase";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import ActionSheet, { SheetManager } from "react-native-actions-sheet";
import { categories } from "@/db/schema";
import { eq, ne } from "drizzle-orm";
import useTransactionStore from "@/helper/store/useTransactionStore";

export default function CategoriesDrawerSheet() {
  const db = useDatabase();
  const activeCategory = useTransactionStore((state) => state.category!)
  const setCategory = useTransactionStore((state) => state.setCategory);

  const { data } = useLiveQuery(
    db.select().from(categories).where(eq(categories.type, activeCategory?.type))
  );

  const toRender = data.filter(
    (category) => activeCategory?.id === null || category.id !== activeCategory?.id
  );

  return (
    <ActionSheet
      containerStyle={{
        height: "60%",
        padding: 10,
        paddingVertical: 20,
      }}
      gestureEnabled={true}
      indicatorStyle={{
        width: 0,
        display: "none",
      }}
    >
      <View style={styles.container}>
        <FlatList
          data={toRender}
          numColumns={2}
          columnWrapperStyle={{ gap: 8 }}
          contentContainerStyle={{ gap: 12 }}
          style={{ flex: 1, width: "100%" }}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable
              onPress={async () => {
                setCategory(item);
                SheetManager.hide("categories-drawer-sheet");
              }}
              style={({ pressed }) => [
                {
                  backgroundColor: pressed ? "rgb(210, 230, 255)" : "white",
                },
                styles.categoryCard,
              ]}
            >
              <Text style={styles.categoryName}>{item.name}</Text>
              {/* <Text>*BALANCE HERE*</Text> */}
            </Pressable>
          )}
        />
      </View>
    </ActionSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    // paddingHorizontal: 12,
    alignItems: "center",
    // justifyContent: "center",
    // backgroundColor: "green",
    borderColor: "black",
    width: "100%",
    height: "100%",
    // borderWidth: 1,
  },
  categoryCard: {
    flex: 1,
    padding: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    justifyContent: "space-between",
  },
  categoryName: {
    fontSize: 18,
  },
});

import InlineDropdown from "@/components/InlineDropdown";
import { CATEGORY_TYPE_LIST, CATEGORY_TYPES } from "@/constants/General";
import * as schema from "@/db/schema";
import { newCategory } from "@/services/CategoryService";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { Link } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";


export default function NewCategoryModal() {
  const [categoryName, setCategoryName] = useState("");
  const [categoryType, setCategoryType] = useState(CATEGORY_TYPE_LIST[0]);

  const context = useSQLiteContext();
  const db = drizzle(context, { schema });

  const handleAddAccount = async () => {
    let toAdd: schema.NewCategory = {
      name: categoryName,
      type: categoryType,
    };
    newCategory(db, toAdd);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerDiv}>
        <Link href="../">
          <Text>Cancel</Text>
        </Link>
        <Text style={styles.headerText}>Category</Text>
        <Link href="../" onPress={handleAddAccount}>
          <Text>Done</Text>
        </Link>
      </View>

      <TextInput
        style={styles.input}
        onChangeText={setCategoryName}
        value={categoryName}
        placeholder="Category Name*"
      />
      <InlineDropdown data={CATEGORY_TYPE_LIST} onSelect={setCategoryType} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 4,
  },
  headerDiv: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-around",
  },
  headerText: {
    fontSize: 20,
  },
  input: {
    height: 40,
    margin: 12,
    borderWidth: 1,
    padding: 10,
  },
});

import InlineDropdown from "@/components/InlineDropdown";
import * as schema from "@/db/schema";
import { newCategory } from "@/services/CategoryService";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { Link } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CATEGORY_TYPES = ["Expense", "Income"];

export default function NewCategoryModal() {
  const [categoryName, setCategoryName] = useState("");
  const [categoryType, setCategoryType] = useState("");

  const context = useSQLiteContext();
  const db = drizzle(context, { schema });

  const handleAddAccount = async () => {
    let toAdd: schema.NewCategory = {
      name: categoryName,
      type: categoryType.toLowerCase(),
    };
    newCategory(db, toAdd);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerDiv}>
        <Link href="../">
          <Text>Cancel</Text>
        </Link>
        <Text style={styles.headerText}>Account</Text>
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
      <InlineDropdown data={CATEGORY_TYPES} onSelect={setCategoryType} />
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

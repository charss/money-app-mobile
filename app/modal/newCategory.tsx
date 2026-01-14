import InlineDropdown from "@/components/InlineDropdown";
import { CATEGORY_TYPE_LIST } from "@/constants/General";
import * as schema from "@/db/schema";
import { newCategory } from "@/services/CategoryService";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { router } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NewCategoryModal() {
  const [categoryName, setCategoryName] = useState("");
  const [categoryType, setCategoryType] = useState(CATEGORY_TYPE_LIST[0]);

  const context = useSQLiteContext();
  const db = drizzle(context, { schema });

  const handleAddCategory = async () => {
    if (!categoryName || !categoryType) {
      let missing = "";
      if (!categoryName && !categoryType) missing = "name and type";
      else if (!categoryName) missing = "name";
      else if (!categoryType) missing = "type";

      Alert.alert("Error", `Invalid category. Missing ${missing}.`);
      router.back();
      return;
    }

    let toAdd: schema.NewCategory = {
      name: categoryName,
      type: categoryType,
    };
    newCategory(db, toAdd);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerDiv}>
        <Pressable
          style={[styles.actionButton, styles.cancelButton]}
          onPress={() => router.back()}
        >
          <Text>Cancel</Text>
        </Pressable>
        <Text style={styles.headerText}>New Category</Text>
        <Pressable
          disabled={!categoryName}
          onPress={handleAddCategory}
          style={({ pressed }) => [
            styles.actionButton,
            styles.doneButton,
            !categoryName && styles.doneDisabled,
            pressed && categoryName && styles.donePressed,
          ]}
        >
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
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
    paddingTop: 10,
    paddingHorizontal: 5,
  },
  headerText: {
    flex: 1,
    fontSize: 20,
    flexGrow: 2,
    textAlign: "center",
    fontWeight: "600",
    margin: 5,
  },
  input: {
    height: 40,
    margin: 12,
    borderWidth: 1,
    padding: 10,
  },
  actionButton: {
    minWidth: 64,
    height: 30,
    paddingHorizontal: 15,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 30,
    fontSize: 100,
    backgroundColor: "#e5e7eb",
  },
  doneButton: {
    backgroundColor: "#22c55e",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 999,
  },
  donePressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  doneDisabled: { backgroundColor: "#d1d5db" },
  doneText: {
    color: "white",
    fontSize: 15,
    fontWeight: 600,
  },
  dontTextDisabled: {
    color: "#9ca3af",
  },
  cancelButton: {
    // backgroundColor: "red",
  },
});

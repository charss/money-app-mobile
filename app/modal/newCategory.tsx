import * as schema from "@/db/schema";
import { useCategoryStore } from "@/helper/store/useCategoryStore";
import { toTitleCase } from "@/helper/textUtil";
import { newCategory } from "@/services/CategoryService";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { router } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { ChevronRight } from "lucide-react-native";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SheetManager } from "react-native-actions-sheet";
import { SafeAreaView } from "react-native-safe-area-context";
import { globalStyles } from "@/assets/styles/globalStyles";

export default function NewCategoryModal() {
  const { category, reset, updateField } = useCategoryStore();
  const context = useSQLiteContext();
  const db = drizzle(context, { schema });

  const handleAddCategory = async () => {
    if (!category.name || !category.type) {
      let missing = "";
      if (!category.name && !category.type) missing = "name and type";
      else if (!category.name) missing = "name";
      else if (!category.type) missing = "type";

      Alert.alert("Error", `Invalid category. Missing ${missing}.`);
      router.back();
      return;
    }

    let toAdd: schema.NewCategory = {
      name: category.name,
      type: category.type,
    };
    newCategory(db, toAdd);
    reset();
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={globalStyles.header}>
          <Pressable
            onPress={() => {
              reset();
              router.back();
            }}
            style={globalStyles.textBtn}
          >
            <Text style={globalStyles.cancelText}>Cancel</Text>
          </Pressable>
          <Text style={globalStyles.headerTitle}>New Category</Text>
          <Pressable
            disabled={!category.name}
            onPress={handleAddCategory}
            style={[globalStyles.doneBtn, !category.name && globalStyles.disabledBtn]}
          >
            <Text
              style={[globalStyles.doneText, !category.name && globalStyles.disabledText]}
            >
              Done
            </Text>
          </Pressable>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={globalStyles.inputLabel}>CATEGORY NAME</Text>
            <TextInput
              style={globalStyles.nameInput}
              onChangeText={(text) => updateField("name", text)}
              value={category.name}
              placeholder="e.g. Groceries"
              placeholderTextColor="#94a3b8"
              autoFocus
            />
          </View>

          <View style={styles.divider} />

          <Pressable
            onPress={() => SheetManager.show("category-type-drawer-sheet")}
            style={styles.selectorRow}
          >
            <View>
              <Text style={globalStyles.inputLabel}>TYPE</Text>
              <Text style={globalStyles.typeText}>
                {category.type ? toTitleCase(category.type) : "Select Type"}
              </Text>
            </View>
            <ChevronRight size={24} color="#cbd5e1" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1e293b",
  },
  textBtn: {
    paddingVertical: 4,
  },
  cancelText: {
    color: "#ef4444",
    fontSize: 16,
  },
  form: {
    marginTop: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#f1f5f9",
  },
  inputGroup: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginLeft: 20,
  },
  selectorRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
});

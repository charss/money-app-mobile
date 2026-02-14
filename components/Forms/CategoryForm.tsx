import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { globalStyles } from "@/assets/styles/globalStyles";
import { useCategoryStore } from "@/helper/store/useCategoryStore";
import { toTitleCase } from "@/helper/textUtil";
import { useSheetActions } from "@/hooks/useSheetAction";
import { Switch } from "react-native-gesture-handler";

interface CategoryFormProps {
  title: string;
  onSave: () => Promise<void>;
}

export default function CategoryForm({ title, onSave }: CategoryFormProps) {
  const { category, reset, updateField } = useCategoryStore();
  const { openCategoryTypeDrawer } = useSheetActions();
  const isEdit = title === "Edit Category";

  const handleCancel = () => {
    reset();
    router.back();
  };

  return (
    <View style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={globalStyles.header}>
          <Pressable onPress={handleCancel} style={globalStyles.textBtn}>
            <Text style={globalStyles.cancelText}>Cancel</Text>
          </Pressable>

          <Text style={styles.headerTitle}>{title}</Text>

          <Pressable
            disabled={!category.name}
            onPress={onSave}
            style={[
              globalStyles.doneBtn,
              !category.name && globalStyles.disabledBtn,
            ]}
          >
            <Text
              style={[
                globalStyles.doneText,
                !category.name && globalStyles.disabledText,
              ]}
            >
              {isEdit ? "Update" : "Done"}
            </Text>
          </Pressable>
        </View>

        <View style={globalStyles.container}>
          <View style={globalStyles.section}>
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
          <View style={globalStyles.section}>
            <Text style={globalStyles.inputLabel}>TYPE</Text>
            <Pressable
              disabled={isEdit}
              onPress={openCategoryTypeDrawer}
              style={({ pressed }) => [
                globalStyles.selectableRow,
                pressed && { backgroundColor: "#F8FAFC" },
                isEdit && { opacity: 0.7 },
              ]}
            >
              <Text
                style={[
                  globalStyles.typeText,
                  isEdit && globalStyles.textDisabled,
                ]}
              >
                {category.type ? toTitleCase(category.type) : "Select Type"}
              </Text>
              {!isEdit && <ChevronRight size={24} color="#cbd5e1" />}
            </Pressable>
            {isEdit && (
              <>
                <View style={styles.divider} />
                <View style={[globalStyles.selectableRow]}>
                  <View style={{ flex: 1 }}>
                    <Text style={globalStyles.archiveText}>ARCHIVE CATEGORY</Text>
                  </View>
                  <Switch
                    trackColor={{ false: "#CBD5E1", true: "#10B981" }}
                    thumbColor={Platform.OS === "ios" ? undefined : "#FFFFFF"}
                    ios_backgroundColor="#CBD5E1"
                    onValueChange={(value) => updateField("isArchive", value)}
                    value={category.isArchive}
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerTitle: { fontSize: 17, fontWeight: "700", color: "#1e293b" },
  form: {
    marginTop: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#f1f5f9",
  },
  inputGroup: { paddingHorizontal: 20, paddingVertical: 15 },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 10,
    marginHorizontal: 20,
  },
  selectorRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
});

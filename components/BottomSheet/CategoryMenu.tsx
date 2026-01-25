import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import { useCategoryStore } from "@/helper/store/useCategoryStore";
import { useFilterStore } from "@/helper/store/useFilterStore";
import useDatabase from "@/hooks/useDatabase";
import { deleteCategory } from "@/services/CategoryService";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import { useRouter } from "expo-router";
import { ReceiptText, SquarePen, Trash2 } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function CategoryMenu() {
  const insets = useSafeAreaInsets();
  const { category } = useCategoryStore();
  const { toggleCategory } = useFilterStore();
  const router = useRouter();
  const db = useDatabase();
  const { closeSheet } = useBottomSheetStore();

  const handleOpenEditCategory = async () => {
    closeSheet();
    router.push("/modal/editCategory");
  };

  return (
    <BottomSheetView
      style={[styles.content, { paddingBottom: insets.bottom + 20 }]}
    >
      <View style={styles.header}>
        <Text style={styles.headerText}>
          {category.name || "Category Options"}
        </Text>
      </View>
      <View style={styles.container}>
        <Pressable onPress={handleOpenEditCategory} style={styles.iconButton}>
          <View style={[styles.iconCircle, { backgroundColor: "#f0f0f0" }]}>
            <SquarePen size={24} color="#333" />
          </View>
          <Text style={styles.buttonLabel}>Edit</Text>
        </Pressable>
        <Pressable
          style={styles.iconButton}
          onPress={() => {
            toggleCategory({
              id: category.id,
              name: category.name,
            });
            closeSheet();
            router.push("/(tabs)/transaction");
          }}
        >
          <View style={[styles.iconCircle, { backgroundColor: "#eef2ff" }]}>
            <ReceiptText size={24} color="#4f46e5" />
          </View>
          <Text style={styles.buttonLabel}>History</Text>
        </Pressable>
        <Pressable
          style={styles.iconButton}
          onPress={() => {
            deleteCategory(db, category.id).then(() => {
              closeSheet();
            });
          }}
        >
          <View style={[styles.iconCircle, { backgroundColor: "#fef2f2" }]}>
            <Trash2 size={24} color="#ef4444" />
          </View>
          <Text style={[styles.buttonLabel, { color: "#ef4444" }]}>Delete</Text>
        </Pressable>
      </View>
    </BottomSheetView>
  );
}
const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#eee",
  },
  headerText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
  },
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 25,
    paddingHorizontal: 10,
  },
  iconButton: {
    alignItems: "center",
    flex: 1,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  buttonLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: "#333",
  },
});

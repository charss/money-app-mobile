import { Ionicons } from "@expo/vector-icons"; // Added for better UX
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { eq } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Categories, categories } from "@/db/schema";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import useDatabase from "@/hooks/useDatabase";

export default function CategoriesSelectionModal() {
  const db = useDatabase();
  const modalRef = useRef<BottomSheetModal>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const { modalPayload, isModalOpen, closeModal } = useBottomSheetStore();
  const activeCategory = useTransactionStore((state) => state.category);
  const setCategory = useTransactionStore((state) => state.setCategory);

  const { data } = useLiveQuery(
    db
      .select()
      .from(categories)
      .where(
        activeCategory ? eq(categories.type, activeCategory.type) : undefined,
      ),
  );

  const animationConfig = useMemo(() => ({ duration: 250 }), []);

  useEffect(() => {
    if (isModalOpen && modalPayload.type === "CATEGORY_SELECTION") {
      modalRef.current?.present();
    } else {
      modalRef.current?.dismiss();
    }
  }, [isModalOpen, modalPayload.type]);

  const handleSelect = (item: Categories) => {
    if (isProcessing) return;
    setIsProcessing(true);
    setCategory({
      id: item.id,
      name: item.name,
      type: item.type,
      transferAccId: item.transfer_acc_id,
    });
    modalRef.current?.dismiss();
    setTimeout(() => setIsProcessing(false), 500);
  };

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.4}
        pressBehavior="close"
      />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={modalRef}
      snapPoints={["60%"]}
      stackBehavior="push"
      backdropComponent={renderBackdrop}
      enableDynamicSizing={false}
      onDismiss={closeModal}
      animationConfigs={animationConfig}
      handleIndicatorStyle={styles.indicator}
      backgroundStyle={styles.sheetBackground}
    >
      <BottomSheetScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Select Category</Text>
          <Text style={styles.headerSubtitle}>
            Classify your {activeCategory?.type.toLowerCase() || "transaction"}
          </Text>
        </View>

        <View style={styles.grid}>
          {data?.map((item) => {
            const isSelected = activeCategory?.id === item.id;

            return (
              <Pressable
                key={item.id}
                onPress={() => handleSelect(item)}
                style={({ pressed }) => [
                  styles.categoryCard,
                  isSelected && styles.selectedCard,
                  pressed && styles.cardPressed,
                ]}
              >
                <View
                  style={[
                    styles.iconCircle,
                    isSelected && styles.selectedIconCircle,
                  ]}
                >
                  <Ionicons
                    name={isSelected ? "checkmark" : "shapes-outline"}
                    size={20}
                    color={isSelected ? "white" : "#64748b"}
                  />
                </View>
                <Text
                  style={[
                    styles.categoryName,
                    isSelected && styles.selectedText,
                  ]}
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    borderRadius: 35,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  indicator: { backgroundColor: "#E2E8F0", width: 40 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  header: { marginBottom: 25, marginTop: 10 },
  headerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
    marginTop: 2,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  categoryCard: {
    width: "48.5%",
    backgroundColor: "#F8FAFC",
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderRadius: 24,
    marginBottom: 12,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  selectedCard: {
    backgroundColor: "#EFF6FF",
    borderColor: "#3B82F6",
  },
  cardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  selectedIconCircle: {
    backgroundColor: "#3B82F6",
  },
  categoryName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#475569",
  },
  selectedText: {
    color: "#1E40AF",
  },
});

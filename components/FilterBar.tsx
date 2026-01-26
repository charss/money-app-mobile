import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFilterStore } from "@/helper/store/useFilterStore";

export default function FilterBar() {
  const { 
    selectedAccounts, 
    selectedCategories, 
    toggleAccount, 
    toggleCategory, 
    clearFilters 
  } = useFilterStore();

  const hasFilters = selectedAccounts.length > 0 || selectedCategories.length > 0;

  if (!hasFilters) return null;

  const filters = [
    ...selectedAccounts.map(acc => ({ ...acc, filterType: 'account' })),
    ...selectedCategories.map(cat => ({ ...cat, filterType: 'category' }))
  ];

  return (
    <View style={styles.filterBar}>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScroll}
        data={filters}
        keyExtractor={(item) => `${item.filterType}-${item.id}`}
        ListHeaderComponent={
          <Pressable style={styles.clearAllButton} onPress={clearFilters}>
            <Text style={styles.clearAllText}>Clear All</Text>
          </Pressable>
        }
        renderItem={({ item }) => {
          const isAccount = item.filterType === 'account';
          return (
            <View 
              style={[
                styles.filterChip, 
                !isAccount && { backgroundColor: "#5856D6" }
              ]}
            >
              <Text style={styles.chipText}>{item.name}</Text>
              <Pressable
                onPress={() => isAccount ? toggleAccount(item) : toggleCategory(item)}
                style={styles.closeIcon}
              >
                <Text style={styles.closeIconText}>✕</Text>
              </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  filterBar: {
    backgroundColor: "#F2F2F7",
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#C6C6C8",
  },
  filterScroll: {
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 8,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007AFF",
    borderRadius: 16,
    paddingLeft: 12,
    paddingRight: 8,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
  },
  closeIcon: {
    marginLeft: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  closeIconText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "bold",
  },
  clearAllButton: {
    justifyContent: 'center',
    marginRight: 12,
  },
  clearAllText: {
    color: "#FF3B30",
    fontSize: 13,
    fontWeight: "700",
  },
});
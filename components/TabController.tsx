import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { toTitleCase } from "@/helper/textUtil";

interface TabControllerProps<T> {
  tabs: T[];
  activeTab: T;
  onChange: (tab: T) => void;
  containerStyle?: ViewStyle;
}

export default function TabController<T extends string>({
  tabs,
  activeTab,
  onChange,
  containerStyle,
}: TabControllerProps<T>) {
  return (
    <View style={[styles.tabWrapper, containerStyle]}>
      <View style={styles.segmentedControl}>
        {tabs.map((type) => (
          <Pressable
            key={type}
            onPress={() => onChange(type)}
            style={[
              styles.segment,
              activeTab === type && styles.activeSegment,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                activeTab === type && styles.activeSegmentText,
              ]}
            >
              {toTitleCase(type)}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabWrapper: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  segmentedControl: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 14,
    padding: 4,
    height: 48,
  },
  segment: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 11,
  },
  activeSegment: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  activeSegmentText: {
    color: "#1E293B",
  },
});
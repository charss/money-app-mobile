import { StyleSheet } from "react-native";

export const dateBarStyles = StyleSheet.create({
  pastPill: {
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  pastText: {
    color: "#B45309",
  },
  futurePill: {
    backgroundColor: "#E0E7FF",
    borderWidth: 1,
    borderColor: "#C7D2FE",
  },
  futureText: {
    color: "#4338CA",
  },
  dateText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  chevronNavButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 22,
  }
});

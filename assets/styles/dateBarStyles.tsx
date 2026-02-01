import { StyleSheet } from "react-native";

export const dateBarStyles = StyleSheet.create({
  dateWrapper: {
    alignItems: "center",
    marginTop: 10,
  },
  dateTrigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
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
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B", // Slate 500
    letterSpacing: 0.5,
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
  },
});

import { StyleSheet } from "react-native";

export const accountStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerDiv: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 10,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  headerText: {
    flex: 1,
    fontSize: 18,
    textAlign: "center",
    fontWeight: "700",
    color: "#111827",
  },
  mainInfoDiv: {
    paddingHorizontal: 20,
  },
  accountName: {
    fontSize: 35,
    marginTop: 10,
    marginBottom: 20,
    includeFontPadding: false,
    color: "#374151",
    fontWeight: "300",
  },
  typeDiv: {},
  inputTitle: {
    fontWeight: 500,
    fontSize: 13,
    color: "#6B7280",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoDiv: {
    gap: 15,
  },
  infoText: {
    fontSize: 25,
  },
  typeText: {
    marginTop: 4,
    fontSize: 25,
    fontWeight: 500,
  },
  addtlInfo: {
    fontSize: 25,
    marginBottom: 10,
  },
  addtlInfoDiv: {
    paddingHorizontal: 20,
  },
  separator: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 20,
    marginHorizontal: 20,
  },
  actionButton: {
    minWidth: 70,
    height: 34,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 17,
    backgroundColor: "#F3F4F6",
  },
  doneButton: {
    backgroundColor: "#22C55E",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  donePressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  doneDisabled: { backgroundColor: "#d1d5db" },
  doneText: {
    color: "white",
    fontSize: 14,
    fontWeight: 600,
  },
  dontTextDisabled: {
    color: "#9ca3af",
  },
  cancelButton: {
    // backgroundColor: "red",
  },
  typeDivDisabled: {
    backgroundColor: "#f0f0f0",
    borderColor: "#ddd",
  },
  textDisabled: {
    color: "#999",
  },
});

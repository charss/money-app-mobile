import { StyleSheet } from "react-native";

export const accountStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  addtlInfoLabel: {
    fontSize: 22,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 15,
  },
  infoFieldWrapper: {
    marginBottom: 20,
  },
  infoText: {
    fontSize: 24,
    fontWeight: "300",
    color: "#1E293B",
  },
  separator: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 10,
    marginHorizontal: 20,
  },

  dateInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 56,
  },
  leftContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  resetCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#FEF2F2",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FEE2E2",
  },
});

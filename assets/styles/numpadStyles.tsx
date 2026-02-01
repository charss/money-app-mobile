import { StyleSheet } from "react-native";

export const numpadStyles = StyleSheet.create({
  displayArea: {
    alignItems: "center",
    paddingBottom: 10,
    width: "100%",
  },
  inputTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  masterAmountContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 110,
  },
  historyWrapper: {
    height: 20,
    justifyContent: "center",
  },
  historyText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#64748B",
  },
  amountHeightLock: {
    height: 70,
    justifyContent: "center",
    width: "100%",
  },
  amountText: {
    fontSize: 56,
    fontWeight: "300",
    color: "#0F172A",
    textAlign: "center",
    includeFontPadding: false,
  },
  currencySuffix: {
    fontSize: 24,
    color: "#94A3B8",
    fontWeight: "300",
  },

  // NUMBERPAD KEY
  keyText: {
    fontSize: 24,
    fontWeight: "300",
    color: "#1E293B",
  },
  disabledKey: {
    color: "#94A3B8",
  },
});

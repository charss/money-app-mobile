import { Colors } from "@/constants/Colors";
import { StyleSheet } from "react-native";

export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1e293b",
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  textBtn: {
    paddingVertical: 4,
  },
  cancelText: {
    color: "#ef4444",
    fontSize: 16,
  },
  doneBtn: {
    backgroundColor: "#22c55e",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  disabledBtn: {
    backgroundColor: "#f1f5f9",
  },
  doneText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  disabledText: {
    color: "#cbd5e1",
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  nameInput: {
    fontSize: 22,
    color: "#1E293B",
    fontWeight: "400",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  donePressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  doneDisabled: { backgroundColor: "#d1d5db" },
  doneTextDisabled: {
    color: "#9ca3af",
  },
  selectableRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    minHeight: 44,
  },
  typeText: {
    fontSize: 20,
    fontWeight: "500",
    color: "#1E293B",
  },
  textDisabled: {
    color: "#CBD5E1",
  },

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15,
    marginBottom: 5,
  },
  inlineDateButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 6,
  },
  inlineDateText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
  },
  closePickerButton: {
    alignItems: "center",
    paddingVertical: 10,
    marginTop: 5,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  closePickerText: {
    color: "#64748b",
    fontWeight: "600",
    fontSize: 14,
  },
  embeddedPickerContainer: {
    backgroundColor: "#f8fafc",
    borderRadius: 20,
    marginVertical: 10,
    padding: 10,
    alignItems: "center",
    width: "100%",
  },

  // FOR ARCHIVING STYLES
  archiveContainer: { marginTop: 32 },
  archiveHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 12,
    gap: 6,
  },
  archiveLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  archiveTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#94A3B8",
    letterSpacing: 0.5,
  },
  archiveGroup: {
    opacity: 0.6,
    backgroundColor: "#F8FAFC",
  },

  archiveSection: {
    marginTop: 10,
    paddingVertical: 15,
  },
  archiveRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 64,
    paddingRight: 4,
  },
  archiveText: {
    fontSize: 13,
    color: "#94A3B8",
    textTransform: "uppercase",
    fontWeight: "600",
    letterSpacing: 0.5
  },

  // DEFAULT COLOR STYLE OF MONEY
  positiveBalanceColor: { color: Colors.positiveBalance },
  negativeBalanceColor: { color: Colors.negativeBalance },
  neutralBalanceColor: { color: "#babec5" },
});

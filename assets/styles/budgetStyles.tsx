import { StyleSheet } from "react-native";

export const budgetStyles = StyleSheet.create({
  parent: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 0,
  },

  // --- Header Styles ---
  typeDiv: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 15,
    marginBottom: 10,
    alignItems: "center",
  },
  headerLabel: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  headerMainAmount: {
    color: "white",
    fontSize: 24,
    fontWeight: "800",
  },
  headerRemainingValue: {
    color: "white",
    fontSize: 18,
    fontWeight: "800",
  },

  // --- Card Styles  ---
  card: {
    backgroundColor: "white",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: "#F0F0F0",
  },
  cardContent: {
    flexDirection: "column",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  iconPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#F8F9FB",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#2D3436",
  },
  totalAmountText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2D3436",
  },
  spentSubText: {
    fontSize: 14,
    color: "#748089",
    marginTop: 2,
    fontWeight: "500",
  },

  // --- Thin Progress Bar ---
  thinTrack: {
    height: 3,
    backgroundColor: "#EEEEEE",
    borderRadius: 2,
    marginTop: 14,
    width: "100%",
  },
  thinFill: {
    height: "100%",
    borderRadius: 2,
  },

  // --- Unbudgeted Section ---
  dividerLine: {
    height: 1,
    backgroundColor: "#EEEEEE",
    marginVertical: 1,
    marginHorizontal: 10,
  },
  unbudgetedDiv: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    padding: 10,
  },
  unbudgetedCard: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
  },
  unbudgetedName: {
    fontSize: 12,
    color: "#555",
    marginRight: 8,
    fontWeight: "600",
  },
  unbudgetedTotal: {
    fontSize: 12,
    fontWeight: "800",
    color: "#1A1A1A",
  },
});

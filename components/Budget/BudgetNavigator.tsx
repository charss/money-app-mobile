import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { differenceInDays, parseISO } from "date-fns";
import { Ionicons } from "@expo/vector-icons";
import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import { formatBudgetDateRange } from "@/helper/dateUtil";

interface BudgetPlan {
  id: string;
  name: string;
  isActive: boolean;
  startDate: string;
  endDate: string;
}

interface BudgetNavigatorProps {
  activePlan: BudgetPlan | null;
  onPrev: () => void;
  onNext: () => void;
}

export const BudgetNavigator = ({
  activePlan,
  onPrev,
  onNext,
}: BudgetNavigatorProps) => {
  const startDate = activePlan?.startDate;
  const endDate = activePlan?.endDate;
  const { setSelectedPlanId } = useDateBudgetStore();

  const todayStr = new Date().toISOString().split("T")[0];
  const isPastPlan = endDate ? endDate < todayStr : false;
  const isFuturePlan = startDate ? startDate > todayStr : false;
  const isCurrentPlan = !isPastPlan && !isFuturePlan;

  const getProgress = () => {
    if (!startDate || !endDate || isFuturePlan) return 0;
    const s = parseISO(startDate);
    const e = parseISO(endDate);
    const now = new Date();
    const total = differenceInDays(e, s) || 1;
    const elapsed = differenceInDays(now, s);
    return Math.min(Math.max((elapsed / total) * 100, 0), 100);
  };

  const daysLeft = endDate
    ? differenceInDays(parseISO(endDate), new Date())
    : 0;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {!isPastPlan ? (
          <TouchableOpacity
            onPress={onPrev}
            disabled={!activePlan}
            style={styles.navButton}
          >
            <Ionicons name="chevron-back" size={24} color="#000" />
          </TouchableOpacity>
        ) : (
          <View style={styles.spacer} />
        )}

        <View style={styles.info}>
          <View style={styles.titleRow}>
            <Text style={styles.name} numberOfLines={1}>
              {activePlan?.name || "No Plan Found"}
            </Text>
            {isPastPlan && (
              <View style={styles.pastPill}>
                <Text style={styles.pastPillText}>PAST</Text>
              </View>
            )}

            {isFuturePlan && (
              <View style={styles.futurePill}>
                <Text style={styles.futurePillText}>UPCOMING</Text>
              </View>
            )}
          </View>
          <Text style={styles.dates}>
            {formatBudgetDateRange(startDate, endDate)}
          </Text>
        </View>

        {!isPastPlan ? (
          <TouchableOpacity
            onPress={onNext}
            disabled={!activePlan}
            style={styles.navButton}
          >
            <Ionicons name="chevron-forward" size={24} color="#000" />
          </TouchableOpacity>
        ) : (
          <View style={styles.spacer} />
        )}
      </View>

      <View style={styles.footer}>
        {isCurrentPlan && activePlan && (
          <View style={styles.barContainer}>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${getProgress()}%` }]} />
            </View>
            <Text style={styles.status}>
              {daysLeft > 0 ? `${daysLeft} DAYS LEFT` : "EXPIRED"}
            </Text>
          </View>
        )}
        {isPastPlan && activePlan && (
          <TouchableOpacity
            style={styles.todayLink}
            onPress={() => setSelectedPlanId(null)}
            activeOpacity={0.6}
          >
            <Text style={styles.todayLinkText}>View Current Plan</Text>
            <Ionicons
              name="arrow-forward"
              size={12}
              color="#666"
              style={{ marginLeft: 4 }}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    paddingBottom: 16,
    marginTop: 10,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  navButton: { padding: 10, width: 44 },
  spacer: { width: 44 },
  info: { alignItems: "center", flex: 1 },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    width: "100%",
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0F172A",
    marginBottom: 2,
    textAlign: "center",
  },
  pastPill: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#FDE68A",
    marginLeft: 4,
  },
  pastPillText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#92400E",
  },
  dates: { fontSize: 13, color: "#64748B", marginTop: 2, fontWeight: "500" },
  footer: {
    paddingHorizontal: 25,
    marginTop: 16,
    alignItems: "center",
  },
  barContainer: { flexDirection: "row", alignItems: "center" },
  track: {
    flex: 1,
    height: 4,
    backgroundColor: "#f0f0f0",
    borderRadius: 2,
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: "#000" },
  status: {
    fontSize: 9,
    fontWeight: "800",
    color: "#ccc",
    marginLeft: 10,
    textAlign: "right",
  },
  futurePill: {
    backgroundColor: "#DBEAFE",
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#BFDBFE",
    marginLeft: 4,
  },
  futurePillText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#1E40AF",
  },
  todayLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  todayLinkText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
    letterSpacing: -0.2,
  },
});

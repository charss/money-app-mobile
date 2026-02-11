import { CURRENCY } from "@/constants/General";
import { getTimeRemaining } from "@/helper/dateUtil";
import { useAccountStore } from "@/helper/store/useAccountStore";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import { useDateStore } from "@/helper/store/useDateStore";
import { useFilterStore } from "@/helper/store/useFilterStore";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { formatAmount } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import { useSheetActions } from "@/hooks/useSheetAction";
import { deleteAccount, getAccountById } from "@/services/AccountService";
import { AccountRow } from "@/types/AccountTypes";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import { useRouter } from "expo-router";
import {
  Calendar,
  HandCoins,
  ReceiptText,
  SquarePen,
  Target,
  Trash2,
} from "lucide-react-native";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AccountMenu() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const db = useDatabase();
  const { setAccount } = useAccountStore();
  const { toggleAccount } = useFilterStore();
  const { initializeTransfer } = useTransactionStore();
  const { payload, closeSheet } = useBottomSheetStore();
  const { openNewTransaction, openTransferSelection } = useSheetActions();
  const { startDate, endDate, dateStatus } = useDateStore();

  if (payload.type !== "ACCOUNT_MENU") return null;

  const { id, name, balance, target_date, is_fave_account, goal } =
    payload.data;

  const currentBalance = Number(balance) || 0;
  const targetGoal = Number(goal) || 0;
  const progressPercent =
    targetGoal > 0 ? Math.min((currentBalance / targetGoal) * 100, 100) : 0;

  const handleOpenEditAccount = async () => {
    const accountFromDb = await getAccountById(db, id);
    if (!accountFromDb) return;
    setAccount(accountFromDb as AccountRow);
    closeSheet();
    router.push("/modal/editAccount");
  };

  const handleTransfer = async () => {
    initializeTransfer(
      { id, name, balance: currentBalance },
      { dateStatus, startDate, endDate },
    );
    closeSheet();
    openNewTransaction();
    openTransferSelection();
  };

  return (
    <BottomSheetView
      style={[styles.content, { paddingBottom: insets.bottom + 20 }]}
    >
      <View style={styles.header}>
        <Text style={styles.accountName}>{name}</Text>
        <Text style={styles.accountBalance}>
          {`${CURRENCY}${formatAmount(currentBalance)}`}
        </Text>
      </View>

      <ScrollView
        style={{ width: "100%" }}
        showsVerticalScrollIndicator={false}
      >
        {targetGoal > 0 && (
          <View style={styles.progressContainer}>
            <View style={styles.progressLabelRow}>
              <View style={styles.row}>
                <Target size={14} color="#64748B" style={{ marginRight: 4 }} />
                <Text style={styles.goalText}>
                  Goal: ₱{targetGoal.toLocaleString()}
                </Text>
              </View>
              <Text style={styles.progressPercentText}>
                {progressPercent.toFixed(1)}%
              </Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${progressPercent}%` },
                ]}
              />
            </View>
          </View>
        )}

        <View style={styles.actionGrid}>
          <Pressable onPress={handleOpenEditAccount} style={styles.gridItem}>
            <View style={[styles.gridCircle, { backgroundColor: "#F1F5F9" }]}>
              <SquarePen size={22} color="#1E293B" />
            </View>
            <Text style={styles.gridLabel}>Edit</Text>
          </Pressable>

          <Pressable onPress={handleTransfer} style={styles.gridItem}>
            <View style={[styles.gridCircle, { backgroundColor: "#F0FDF4" }]}>
              <HandCoins size={22} color="#16A34A" />
            </View>
            <Text style={styles.gridLabel}>Transfer</Text>
          </Pressable>

          <Pressable
            style={styles.gridItem}
            onPress={() => {
              closeSheet();
              toggleAccount({ id, name });
              router.push("/(tabs)/transaction");
            }}
          >
            <View style={[styles.gridCircle, { backgroundColor: "#EEF2FF" }]}>
              <ReceiptText size={22} color="#4F46E5" />
            </View>
            <Text style={styles.gridLabel}>History</Text>
          </Pressable>
        </View>

        <View style={styles.listSection}>
          {/* <Text style={styles.listHeader}>Details</Text> */}

          {/* <View style={styles.listRow}>
            <View style={styles.row}>
              <View style={styles.listIconBox}>
                <Star size={18} color={is_fave_account ? "#EAB308" : "#64748B"} />
              </View>
              <Text style={styles.listLabel}>{is_fave_account ? "Favorite Account" : "Add to Favorites"}</Text>
            </View>
            <ChevronRight size={16} color="#CBD5E1" />
          </View> */}

          {target_date && (
            <View style={styles.listRow}>
              <View style={styles.row}>
                <View style={styles.listIconBox}>
                  <Calendar size={18} color="#64748B" />
                </View>
                <View>
                  <Text style={styles.listLabel}>
                    Target: {""}
                    {(() => {
                      const [year, month, day] = target_date
                        .split("-")
                        .map(Number);
                      const displayDate = new Date(year, month - 1, day);
                      return displayDate.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      });
                    })()}
                  </Text>
                  <Text style={styles.timeRemainingText}>
                    {getTimeRemaining(target_date)}
                  </Text>
                </View>
              </View>
            </View>
          )}

          <Pressable
            style={styles.listRow}
            onPress={() => {
              Alert.alert("Delete", "Are you sure?", [
                { text: "Cancel" },
                {
                  text: "Delete",
                  style: "destructive",
                  onPress: () => deleteAccount(db, id).then(closeSheet),
                },
              ]);
            }}
          >
            <View style={styles.row}>
              <View
                style={[styles.listIconBox, { backgroundColor: "#FEF2F2" }]}
              >
                <Trash2 size={18} color="#EF4444" />
              </View>
              <Text style={[styles.listLabel, { color: "#EF4444" }]}>
                Delete Account
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </BottomSheetView>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: "center" },
  header: {
    width: "100%",
    paddingVertical: 24,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  accountName: {
    fontSize: 18,
    fontWeight: "500",
    color: "#64748B",
    marginBottom: 4,
  },
  accountBalance: {
    fontSize: 32,
    fontWeight: "600",
    color: "#0F172A",
  },
  row: { flexDirection: "row", alignItems: "center" },
  progressContainer: { width: "100%", paddingHorizontal: 24, marginTop: 20 },
  progressLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  goalText: { fontSize: 13, fontWeight: "600", color: "#64748B" },
  progressPercentText: { fontSize: 13, fontWeight: "700", color: "#0F172A" },
  progressBarBg: {
    height: 10,
    backgroundColor: "#E2E8F0",
    borderRadius: 5,
    overflow: "hidden",
  },
  progressBarFill: { height: "100%", backgroundColor: "#007AFF" },
  actionGrid: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    paddingVertical: 24,
  },
  gridItem: { alignItems: "center", width: 80 },
  gridCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  gridLabel: { fontSize: 13, fontWeight: "600", color: "#334155" },
  listSection: { width: "100%", paddingHorizontal: 20, marginTop: 10 },
  listHeader: {
    fontSize: 11,
    fontWeight: "800",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
  },
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#F1F5F9",
  },
  listIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  listLabel: { fontSize: 16, fontWeight: "500", color: "#1E293B" },
  timeRemainingText: {
    fontSize: 12,
    color: "#94A3B8",
    fontWeight: "500",
    marginTop: 2,
  },
});

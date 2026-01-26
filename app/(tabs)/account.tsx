import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { accounts } from "@/db/schema";
import { formatAmount, toTitleCase } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import { ChevronRight } from "lucide-react-native";
import "react-native-get-random-values";
import { useSheetActions } from "@/hooks/useSheetAction";
import { CURRENCY } from "@/constants/General";

export default function AccountScreen() {
  const db = useDatabase();
  const { data } = useLiveQuery(db.select().from(accounts));
  const { openAccountMenu } = useSheetActions();

  const renderAccounts = (type: string) => {
    const isDebtType = type === "debt";
    const toRender = data?.filter((account) => account.account_type === type) || [];
    
    if (toRender.length === 0) return null;

    const totalValue = toRender.reduce(
      (sum, item) => sum + (isDebtType ? (item.owed || 0) : (item.balance || 0)),
      0
    );

    let title = type === "regular" ? "Accounts" : toTitleCase(type);

    return (
      <View style={styles.section}>
        <View style={styles.headerRow}>
          <Text style={styles.typeTitle}>{title}</Text>
          <Text style={[
            styles.sectionTotal, 
            isDebtType && totalValue > 0 ? styles.negativeColor : styles.mainTextColor
          ]}>
            {CURRENCY}{formatAmount(totalValue)}
          </Text>
        </View>

        <View style={styles.group}>
          {toRender.map((item, index) => {
            const amount = isDebtType ? item.owed : item.balance;

            const getAmountStyle = () => {
              if (amount === 0) return styles.neutralColor;
              if (isDebtType) return amount > 0 ? styles.negativeColor : styles.positiveColor;
              return amount > 0 ? styles.positiveColor : styles.negativeColor;
            };

            return (
              <View key={item.id}>
                <Pressable
                  onPress={() => openAccountMenu({ id: item.id, name: item.name })}
                  style={({ pressed }) => [
                    styles.row,
                    { backgroundColor: pressed ? "#F8FAFC" : "transparent" },
                  ]}
                >
                  <View style={styles.leftContent}>
                    <Text style={styles.accountName}>{item.name}</Text>
                  </View>

                  <View style={styles.rightContent}>
                    <Text style={[styles.amountText, getAmountStyle()]}>
                      {CURRENCY}{formatAmount(amount)}
                    </Text>
                    <ChevronRight size={14} color="#CBD5E1" style={{ marginLeft: 6 }} />
                  </View>
                </Pressable>
                {index !== toRender.length - 1 && <View style={styles.divider} />}
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.parent}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderAccounts("regular")}
        {renderAccounts("savings")}
        {renderAccounts("debt")}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  parent: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
    paddingTop: 16,
  },
  section: {
    marginBottom: 28,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingHorizontal: 24,
    marginBottom: 10,
  },
  typeTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  sectionTotal: {
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  mainTextColor: {
    color: "#1E293B",
  },
  group: {
    backgroundColor: "white",
    marginHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 12,
    elevation: 2,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  leftContent: {
    flex: 1,
  },
  rightContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  accountName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#475569",
  },
  amountText: {
    fontSize: 16,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  positiveColor: {
    color: "#10B981",
  },
  negativeColor: {
    color: "#EF4444",
  },
  neutralColor: {
    color: "#94A3B8",
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginLeft: 20,
  },
});
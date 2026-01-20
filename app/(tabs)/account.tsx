import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { SheetManager } from "react-native-actions-sheet";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { accounts } from "@/db/schema";
import { formatAmount, toTitleCase } from "@/helper/textUtil";
import useDatabase from "@/hooks/useDatabase";
import { ChevronRight } from "lucide-react-native";
import "react-native-get-random-values";

export default function AccountScreen() {
  const db = useDatabase();
  const { data } = useLiveQuery(db.select().from(accounts));

  const renderAccounts = (type: string) => {
    const toRender =
      data?.filter((account) => account.account_type === type) || [];
    if (toRender.length === 0) return null;

    let title = type === "regular" ? "Accounts" : toTitleCase(type);

    return (
      <View style={styles.section}>
        <Text style={styles.typeTitle}>{title}</Text>
        <View style={styles.group}>
          {toRender.map((item, index) => {
            const isDebtType = type === "debt";
            const amount = isDebtType ? item.owed : item.balance;

            const getAmountStyle = () => {
              if (amount > 0) return styles.positiveColor;
              if (amount < 0) return styles.negativeColor;
              return styles.neutralColor;
            };

            return (
              <View key={item.id}>
                <Pressable
                  onPress={() => {
                    SheetManager.show("account-menu-sheet", {
                      payload: { id: item.id, name: item.name },
                    });
                  }}
                  style={({ pressed }) => [
                    styles.row,
                    { backgroundColor: pressed ? "#F8FAFC" : "white" },
                  ]}
                >
                  <View style={styles.leftContent}>
                    <Text style={styles.accountName}>{item.name}</Text>
                  </View>

                  <View style={styles.rightContent}>
                    <Text style={[styles.amountText, getAmountStyle()]}>
                      {formatAmount(amount)}
                    </Text>
                    <ChevronRight
                      size={14}
                      color="#CBD5E1"
                      style={{ marginLeft: 6 }}
                    />
                  </View>
                </Pressable>
                {index !== toRender.length - 1 && (
                  <View style={styles.divider} />
                )}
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
    marginBottom: 32,
  },
  typeTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginLeft: 28,
    marginBottom: 10,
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
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 22,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderColor: "#e2e8f0",
  },
  leftContent: {
    flex: 1,
  },
  rightContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  accountName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#475569",
  },
  amountText: {
    fontSize: 22,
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

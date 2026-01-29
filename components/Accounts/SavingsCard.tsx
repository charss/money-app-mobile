import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Gift, User, Monitor, Camera, MoreVertical } from "lucide-react-native";
import Svg, { Circle } from "react-native-svg";
import { formatAmount } from "@/helper/textUtil";
import { CURRENCY } from "@/constants/General";
import { globalStyles } from "@/assets/styles/globalStyles";
import { getTimeRemaining } from "@/helper/dateUtil";

interface SavingsCardProps {
  item: {
    id: string;
    name: string;
    balance: number;
    goal: number;
    target_date?: string | null;
  };
  index: number;
  onPress: () => void;
}

const getTheme = (index: number) => {
  const themes = [
    {
      accent: "#2563EB",
      icon: (color: string) => <Gift size={22} color={color} />,
    },
    {
      accent: "#7C3AED",
      icon: (color: string) => <User size={22} color={color} />,
    },
    {
      accent: "#D97706",
      icon: (color: string) => <Monitor size={22} color={color} />,
    },
    {
      accent: "#CA8A04",
      icon: (color: string) => <Camera size={22} color={color} />,
    },
  ];
  return themes[index % themes.length];
};

export const SavingsCard = ({ item, index, onPress }: SavingsCardProps) => {
  const theme = getTheme(index);
  const amount = item.balance || 0;
  const goal = item.goal || 0;

  const size = 64;
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progressPercent = goal > 0 ? Math.min(amount / goal, 1) : 0;
  const strokeDashoffset = circumference - progressPercent * circumference;

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.container}>
        <View style={styles.progressWrapper}>
          <Svg width={size} height={size}>
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#F1F5F9"
              strokeWidth={strokeWidth}
              fill="none"
            />
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={theme.accent}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="none"
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          </Svg>
          <View style={styles.iconInside}>{theme.icon(theme.accent)}</View>
        </View>

        <View style={styles.content}>
          <Text style={styles.nameText} numberOfLines={1}>
            {item.name}
          </Text>
          <Text
            style={[
              styles.amountText,
              amount === 0 ? globalStyles.neutralBalanceColor : "",
            ]}
          >
            {`${CURRENCY}${formatAmount(amount)}`}
          </Text>

          <View style={styles.footerInfo}>
            <Text style={styles.goalText}>
              {`${CURRENCY}${formatAmount(goal)} Goal`}
            </Text>
            {item.target_date && (
              <>
                <View style={styles.dot} />
                <Text style={styles.deadlineText}>
                  {getTimeRemaining(item.target_date)}
                </Text>
              </>
            )}
          </View>
        </View>

        <View style={styles.rightAction}>
          <MoreVertical size={20} color="#CBD5E1" />
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    padding: 20,
    width: "100%",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  progressWrapper: {
    width: 64,
    height: 64,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  iconInside: {
    position: "absolute",
  },
  content: {
    flex: 1,
  },
  nameText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 2,
  },
  amountText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1E293B",
    letterSpacing: -0.5,
  },
  footerInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  goalText: {
    fontSize: 13,
    color: "#94A3B8",
    fontWeight: "500",
  },
  deadlineText: {
    fontSize: 13,
    color: "#94A3B8",
    fontWeight: "500",
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#E2E8F0",
    marginHorizontal: 8,
  },
  rightAction: {
    alignSelf: "flex-start",
    marginTop: -4,
  },
});

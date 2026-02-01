import { Check, Delete, Equal } from "lucide-react-native";
import { JSX, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import { CURRENCY } from "@/constants/General";
import { numpadStyles } from "@/assets/styles/numpadStyles";
import { cleanMath } from "@/helper/mathUtil";

const COLORS = {
  GREEN_CHECK: "#94C184",
  KEY_BG: "#F8FAFC",
  TEXT_MAIN: "#1E293B",
  TEXT_MUTED: "#94A3B8",
  WHITE: "#FFFFFF",
};

const MATH_SYMBOLS = ["+", "-", "×", "÷"];

export default function NumpadSheet() {
  const { payload, closeSheet } = useBottomSheetStore();
  const insets = useSafeAreaInsets();

  const [amount, setAmount] = useState(
    payload.type === "NUMPAD" ? payload.data.defaultValue.toString() : "0",
  );
  const [operator, setOperator] = useState("");

  if (payload.type !== "NUMPAD") return null;
  const { inputTitle, onSubmit } = payload.data;

  const formatCurrencyValue = (val: number) =>
    Math.round((val + Number.EPSILON) * 100) / 100;

  const formatDisplay = (val: string) => {
    const parts = val.split(/([+\-×÷])/);
    return parts
      .map((part) => {
        if (MATH_SYMBOLS.includes(part) || part === "") return part;
        const [integer, decimal] = part.split(".");
        const formattedInt = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        return decimal !== undefined
          ? `${formattedInt}.${decimal}`
          : formattedInt;
      })
      .join("");
  };

  const handleDoEquation = (): string => {
    let numbers = amount.split(operator).map((x) => parseFloat(x));
    if (amount[0] === "-" && operator === "-") {
      numbers[1] *= -1;
      numbers = numbers.slice(1);
    }
    if (isNaN(numbers[1])) return numbers[0].toString();

    let newAmount = 0;
    if (operator === "+") newAmount = numbers[0] + numbers[1];
    else if (operator === "-") newAmount = numbers[0] - numbers[1];
    else if (operator === "×") newAmount = numbers[0] * numbers[1];
    else if (operator === "÷") newAmount = numbers[0] / numbers[1];

    newAmount = cleanMath(newAmount);
    const resultStr = formatCurrencyValue(newAmount).toString();
    setOperator("");

    return isNaN(newAmount) ? "0" : resultStr;
  };

  const handleSymbolClick = (symbol: string) => {
    if (amount === "-" && symbol === "=") return setAmount("0");
    else if (symbol === "=" && !operator) handleDone();
    else if (amount === "0" || amount === "-") return setAmount("-");

    let tempAmount = amount;

    if (operator) {
      tempAmount = handleDoEquation();
      if (!tempAmount) tempAmount = amount.substring(0, amount.length - 1);
    }
    if (symbol === "=") {
      setAmount(tempAmount);
      setOperator("");
      return;
    }
    setAmount(tempAmount + symbol);
    setOperator(symbol);
  };

  const handleNumberClick = (digit: string) => {
    const parts = amount.split(/[÷×+\-]/);
    const currentOperand = parts[parts.length - 1];
    if (digit === "." && currentOperand.includes(".")) return;
    if (
      currentOperand.includes(".") &&
      currentOperand.split(".")[1]?.length >= 2
    )
      return;

    if (amount === "-" && digit === ".") return;
    else if (amount === "0" && digit !== ".") setAmount(digit);
    else if (amount === "-0" && digit !== ".") setAmount(`-${digit}`);
    else setAmount(amount + digit);
  };

  const handleBackspace = () => {
    const lastChar = amount[amount.length - 1];
    if (MATH_SYMBOLS.includes(lastChar)) setOperator("");
    if (amount.length <= 1) setAmount("0");
    else setAmount(amount.slice(0, -1));
  };

  const handleDone = () => {
    if (operator) {
      setAmount(handleDoEquation());
      return;
    }
    onSubmit(formatCurrencyValue(parseFloat(amount)));
    closeSheet();
  };

  const renderKey = (
    label: string | JSX.Element,
    onPress: () => void,
    flex = 1,
  ) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.key,
        { flex },
        pressed && { backgroundColor: "#F1F5F9" },
      ]}
    >
      {typeof label === "string" ? (
        <Text style={numpadStyles.keyText}>{label}</Text>
      ) : (
        label
      )}
    </Pressable>
  );

  return (
    <BottomSheetView
      style={[styles.actionContainer, { paddingBottom: insets.bottom + 20 }]}
    >
      <View style={styles.headerSection}>
        <Text style={styles.emphasizedTitleText}>
          {(inputTitle || "Amount").toUpperCase()}
        </Text>
      </View>

      <View style={styles.displayArea}>
        <View style={styles.amountArea}>
          <View style={styles.historyContainer}>
            {operator ? (
              <Text style={styles.historyText}>
                <Text style={numpadStyles.historyText}>
                  {(() => {
                    const opIndex = amount.indexOf(operator, 1);

                    const firstOperand =
                      opIndex !== -1 ? amount.substring(0, opIndex) : amount;

                    return formatDisplay(firstOperand);
                  })()}{" "}
                  {operator}
                </Text>
              </Text>
            ) : null}
          </View>

          <View style={styles.mainAmountRow}>
            <Text
              style={numpadStyles.amountText}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.5}
            >
              {operator
                ? formatDisplay(
                    amount.substring(amount.lastIndexOf(operator) + 1) || "0",
                  )
                : formatDisplay(amount)}
            </Text>
            <Text style={styles.currencySymbol}>{CURRENCY}</Text>
          </View>
        </View>
      </View>

      <View style={styles.grid}>
        <View style={styles.row}>
          <View style={styles.numpadTop}>
            {renderKey("÷", () => handleSymbolClick("÷"))}
            {renderKey("7", () => handleNumberClick("7"))}
            {renderKey("8", () => handleNumberClick("8"))}
            {renderKey("9", () => handleNumberClick("9"))}
          </View>
          {renderKey(
            <Delete color={COLORS.TEXT_MAIN} size={22} />,
            handleBackspace,
          )}
        </View>

        <View style={styles.row}>
          <View style={{ flex: 4 }}>
            <View style={styles.innerRow}>
              {renderKey("×", () => handleSymbolClick("×"))}
              {renderKey("4", () => handleNumberClick("4"))}
              {renderKey("5", () => handleNumberClick("5"))}
              {renderKey("6", () => handleNumberClick("6"))}
            </View>
            <View style={styles.innerRow}>
              {renderKey("-", () => handleSymbolClick("-"))}
              {renderKey("1", () => handleNumberClick("1"))}
              {renderKey("2", () => handleNumberClick("2"))}
              {renderKey("3", () => handleNumberClick("3"))}
            </View>
            <View style={styles.innerRow}>
              {renderKey("+", () => handleSymbolClick("+"))}
              {renderKey("0", () => handleNumberClick("0"), 2)}
              {renderKey(".", () => handleNumberClick("."))}
            </View>
          </View>

          <View style={{ flex: 1, paddingBottom: 10 }}>
            <Pressable
              style={styles.confirmButton}
              onPress={() => handleSymbolClick("=")}
            >
              {operator ? (
                <Equal color="white" strokeWidth={1} size={32} />
              ) : (
                <Check color="white" strokeWidth={1} size={32} />
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </BottomSheetView>
  );
}

const styles = StyleSheet.create({
  actionContainer: { paddingHorizontal: 20, backgroundColor: COLORS.WHITE },
  headerSection: {
    alignItems: "center",
    paddingTop: 16,
    width: "100%",
  },
  emphasizedTitleText: {
    fontSize: 16,
    fontWeight: "300",
    color: "#1e1e1e",
    letterSpacing: 4,
    textAlign: "center",
    marginBottom: 5,
  },

  displayArea: { alignItems: "center", paddingTop: 10, paddingBottom: 20 },
  amountArea: { alignItems: "center", width: "100%" },

  mainAmountRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
  },
  currencySymbol: {
    fontSize: 24,
    color: "#CBD5E1",
    marginLeft: 8,
  },

  historyContainer: { height: 20, justifyContent: "center" },
  historyText: { fontSize: 16, color: COLORS.TEXT_MUTED, fontWeight: "500" },

  grid: { marginTop: 5 },
  row: { flexDirection: "row", gap: 10 },

  numpadTop: {
    flex: 4,
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },

  innerRow: { flexDirection: "row", gap: 10, marginBottom: 10 },
  key: {
    height: 64,
    backgroundColor: COLORS.KEY_BG,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 16,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: COLORS.GREEN_CHECK,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
});

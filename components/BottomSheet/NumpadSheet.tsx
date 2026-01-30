import { toTitleCase } from "@/helper/textUtil";
import { Check, Delete, Equal } from "lucide-react-native";
import { JSX, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import { CURRENCY } from "@/constants/General";
import { numpadStyles } from "@/assets/styles/numpadStyles";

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

  const [currentInput, setCurrentInput] = useState(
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
    let parts = currentInput.split(operator);
    let n1 = parseFloat(parts[0]);
    let n2 = parseFloat(parts[1]);
    if (isNaN(n2)) return parts[0];
    let result = 0;
    if (operator === "+") result = n1 + n2;
    else if (operator === "-") result = n1 - n2;
    else if (operator === "×") result = n1 * n2;
    else if (operator === "÷") result = n1 / n2;
    const resultStr = formatCurrencyValue(result).toString();
    setOperator("");
    return resultStr;
  };

  const handleSymbolClick = (symbol: string) => {
    if (currentInput === "0" || currentInput === "") return;
    let tempInput = currentInput;
    if (operator) tempInput = handleDoEquation();
    setCurrentInput(tempInput + symbol);
    setOperator(symbol);
  };

  const handleNumberClick = (digit: string) => {
    const parts = currentInput.split(/[÷×+\-]/);
    const currentOperand = parts[parts.length - 1];
    if (digit === "." && currentOperand.includes(".")) return;
    if (
      currentOperand.includes(".") &&
      currentOperand.split(".")[1]?.length >= 2
    )
      return;
    if (currentInput === "0" && digit !== ".") setCurrentInput(digit);
    else setCurrentInput(currentInput + digit);
  };

  const handleBackspace = () => {
    const lastChar = currentInput[currentInput.length - 1];
    if (MATH_SYMBOLS.includes(lastChar)) setOperator("");
    if (currentInput.length <= 1) setCurrentInput("0");
    else setCurrentInput(currentInput.slice(0, -1));
  };

  const handleDone = () => {
    if (operator) {
      setCurrentInput(handleDoEquation());
      return;
    }
    onSubmit(formatCurrencyValue(parseFloat(currentInput)));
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
            {operator && (
              <Text style={styles.historyText}>
                {formatDisplay(currentInput.split(operator)[0])} {operator}
              </Text>
            )}
          </View>

          <View style={styles.mainAmountRow}>
            <Text
              style={numpadStyles.amountText}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.5}
            >
              {operator
                ? formatDisplay(currentInput.split(operator)[1] || "0")
                : formatDisplay(currentInput)}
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
            <Pressable style={styles.confirmButton} onPress={handleDone}>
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

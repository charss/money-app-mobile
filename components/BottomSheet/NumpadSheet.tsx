import { toTitleCase } from "@/helper/textUtil";
import { Check, Delete, Equal } from "lucide-react-native";
import { JSX, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import { CURRENCY } from "@/constants/General";

const COLORS = {
  GREEN_CHECK: "#94C184",
  KEY_BG: "#F5F5F5",
  TEXT_MAIN: "#000000",
  TEAL: "#00B386",
  BORDER: "#E5E5E5",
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

  const formatCurrencyValue = (val: number) => {
    return Math.round((val + Number.EPSILON) * 100) / 100;
  };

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

    if (currentOperand.includes(".")) {
      const [, decimals] = currentOperand.split(".");
      if (decimals && decimals.length >= 2) return;
    }

    if (currentInput === "0" && digit !== ".") {
      setCurrentInput(digit);
    } else {
      setCurrentInput(currentInput + digit);
    }
  };

  const handleBackspace = () => {
    const lastChar = currentInput[currentInput.length - 1];
    if (MATH_SYMBOLS.includes(lastChar)) setOperator("");

    if (currentInput.length <= 1) setCurrentInput("0");
    else setCurrentInput(currentInput.slice(0, -1));
  };

  const handleDone = () => {
    let finalValueStr = currentInput;

    if (operator) {
      setCurrentInput(handleDoEquation());
      return;
    }

    const finalNumber = formatCurrencyValue(parseFloat(finalValueStr));
    onSubmit(finalNumber);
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
        pressed && { backgroundColor: "#EAEAEA" },
      ]}
    >
      {typeof label === "string" ? (
        <Text style={styles.keyText}>{label}</Text>
      ) : (
        label
      )}
    </Pressable>
  );

  return (
    <BottomSheetView
      style={[styles.actionContainer, { paddingBottom: insets.bottom + 20 }]}
    >
      <View style={styles.container}>
        <View style={styles.displayArea}>
          <Text style={styles.titleText}>
            {toTitleCase(inputTitle || "Amount")}
          </Text>
          <Text style={styles.amountText} numberOfLines={1}>
            {formatDisplay(currentInput)} {CURRENCY}
          </Text>
        </View>

        <View style={styles.grid}>
          <View style={styles.mainGridRow}>
            <View style={{ flex: 4, flexDirection: "row", gap: 8 }}>
              {renderKey("÷", () => handleSymbolClick("÷"))}
              {renderKey("7", () => handleNumberClick("7"))}
              {renderKey("8", () => handleNumberClick("8"))}
              {renderKey("9", () => handleNumberClick("9"))}
            </View>
            <View style={{ flex: 1 }}>
              {renderKey(
                <Delete color={COLORS.TEXT_MAIN} size={22} />,
                handleBackspace,
              )}
            </View>
          </View>

          <View style={styles.mainGridRow}>
            <View style={{ flex: 4 }}>
              <View style={styles.row}>
                {renderKey("×", () => handleSymbolClick("×"))}
                {renderKey("4", () => handleNumberClick("4"))}
                {renderKey("5", () => handleNumberClick("5"))}
                {renderKey("6", () => handleNumberClick("6"))}
              </View>
              <View style={styles.row}>
                {renderKey("-", () => handleSymbolClick("-"))}
                {renderKey("1", () => handleNumberClick("1"))}
                {renderKey("2", () => handleNumberClick("2"))}
                {renderKey("3", () => handleNumberClick("3"))}
              </View>
              <View style={styles.row}>
                {renderKey("+", () => handleSymbolClick("+"))}
                {renderKey("0", () => handleNumberClick("0"), 2)}
                {renderKey(".", () => handleNumberClick("."))}
              </View>
            </View>

            <View style={{ flex: 1 }}>
              <Pressable style={styles.doneButton} onPress={handleDone}>
                {operator ? (
                  <Equal color="black" size={28} />
                ) : (
                  <Check color="black" size={28} />
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </BottomSheetView>
  );
}

const styles = StyleSheet.create({
  actionContainer: { padding: 10 },
  container: { padding: 16, backgroundColor: "white" },
  displayArea: { alignItems: "center", marginBottom: 20 },
  titleText: { color: COLORS.TEAL, fontSize: 16, fontWeight: "500" },
  amountText: {
    fontSize: 44,
    color: COLORS.TEAL,
    fontWeight: "400",
    marginTop: 4,
  },
  grid: { marginTop: 10 },
  row: { flexDirection: "row", gap: 8, marginBottom: 8 },
  mainGridRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  key: {
    height: 70,
    backgroundColor: COLORS.KEY_BG,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },
  keyText: { fontSize: 24, color: COLORS.TEXT_MAIN },
  doneButton: {
    flex: 1,
    backgroundColor: COLORS.GREEN_CHECK,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    minHeight: 226,
  },
});

import { toTitleCase } from "@/helper/textUtil";
import { Check, Delete } from "lucide-react-native";
import { JSX, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";

const COLORS = {
  GREEN_CHECK: "#94C184",
  KEY_BG: "#F5F5F5",
  TEXT_MAIN: "#000000",
  TEAL: "#00B386",
  BORDER: "#E5E5E5",
};

export default function NumpadSheet() {
  console.log("IM OPENING");
  const { payload, closeSheet } = useBottomSheetStore();
  const insets = useSafeAreaInsets();
  const [currentInput, setCurrentInput] = useState(
    payload.type === "NUMPAD" ? payload.data.defaultValue.toString() : "0",
  );
  const [mode, setMode] = useState<"CREDIT" | "BALANCE">("BALANCE");

  // Guard to ensure we have the correct data
  if (payload.type !== "NUMPAD") return null;
  const { inputTitle, onSubmit } = payload.data;

  const handleDone = () => {
    onSubmit(parseFloat(currentInput));
    closeSheet();
  };

  const handleNumberClick = (digit: string) => {
    if (digit === "." && currentInput.includes(".")) return;
    if (currentInput === "0" && digit !== ".") {
      setCurrentInput(digit);
    } else {
      setCurrentInput(currentInput + digit);
    }
  };

  const handleBackspace = () => {
    if (currentInput.length <= 1) setCurrentInput("0");
    else setCurrentInput(currentInput.slice(0, -1));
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
            {toTitleCase(inputTitle || "Account balance")}
          </Text>
          <Text style={styles.amountText}>{currentInput} ₱</Text>
        </View>

        {/* <View style={styles.modeRow}>
          <Pressable
            style={[styles.modeButton, mode === "CREDIT" && styles.activeMode]}
            onPress={() => setMode("CREDIT")}
          >
            <Text
              style={[
                styles.modeText,
                mode === "CREDIT" && styles.activeModeText,
              ]}
            >
              CREDIT
            </Text>
          </Pressable>
          <Pressable
            style={[styles.modeButton, mode === "BALANCE" && styles.activeMode]}
            onPress={() => setMode("BALANCE")}
          >
            <Text
              style={[
                styles.modeText,
                mode === "BALANCE" && styles.activeModeText,
              ]}
            >
              BALANCE
            </Text>
          </Pressable>
        </View> */}

        <View style={styles.grid}>
          <View style={styles.mainGridRow}>
            <View style={{ flex: 4, flexDirection: "row", gap: 8 }}>
              {renderKey("÷", () => {})}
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
                {renderKey("×", () => {})}
                {renderKey("4", () => handleNumberClick("4"))}
                {renderKey("5", () => handleNumberClick("5"))}
                {renderKey("6", () => handleNumberClick("6"))}
              </View>
              <View style={styles.row}>
                {renderKey("-", () => {})}
                {renderKey("1", () => handleNumberClick("1"))}
                {renderKey("2", () => handleNumberClick("2"))}
                {renderKey("3", () => handleNumberClick("3"))}
              </View>
              <View style={styles.row}>
                {renderKey("+", () => {})}
                {renderKey("0", () => handleNumberClick("0"), 2)}
                {renderKey(".", () => handleNumberClick("."))}
              </View>
            </View>

            <View style={{ flex: 1 }}>
              <Pressable style={styles.doneButton} onPress={handleDone}>
                <Check color="black" size={28} />
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </BottomSheetView>
  );
}

const styles = StyleSheet.create({
  actionContainer: {
    padding: 10,
  },
  container: { padding: 16, backgroundColor: "white" },
  displayArea: { alignItems: "center", marginBottom: 20 },
  titleText: { color: COLORS.TEAL, fontSize: 16, fontWeight: "500" },
  amountText: {
    fontSize: 52,
    color: COLORS.TEAL,
    fontWeight: "400",
    marginTop: 4,
  },

  grid: { marginTop: 10 },
  row: { flexDirection: "row", gap: 8, marginBottom: 8 },
  mainGridRow: { flexDirection: "row", gap: 8, marginBottom: 8 },

  modeRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  modeButton: {
    flex: 1,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  activeMode: { backgroundColor: COLORS.TEAL, borderColor: COLORS.TEAL },
  modeText: { color: "#888", fontWeight: "600" },
  activeModeText: { color: "white" },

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
    // Calculated height: (70 key height * 3 rows) + (8 gap * 2)
    minHeight: 226,
  },
});

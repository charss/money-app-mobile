import { cleanMath } from "@/helper/mathUtil";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { formatAmount, toTitleCase } from "@/helper/textUtil";
import { Check, Delete } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SheetManager } from "react-native-actions-sheet";

const MATH_SYMBOLS = ["+", "-", "*", "/"];
const KEY_COLOR = "#f3f3f3";
export default function NumberPad({
  actionDone,
  inputTitle,
  defaultInput = 0,
  withComments = true,
  isBudget = false,
}: {
  actionDone: Function;
  inputTitle: string;
  defaultInput?: number;
  withComments?: boolean;
  isBudget?: boolean;
}) {
  const [amount, setAmount] = useState("0");
  const [decimalCount, setDecimalCount] = useState(-1);
  const [decimalCount2, setDecimalCount2] = useState(-1);
  const [operator, setOperator] = useState("");
  const {
    account,
    category,
    description,
    setDescription,
    shouldFocusComment,
    resetFocus,
  } = useTransactionStore();

  const commentInputRef = useRef<TextInput>(null);

  const decimalTarget = !operator ? decimalCount : decimalCount2;
  const decimalAction = !operator ? setDecimalCount : setDecimalCount2;

  const formatDisplay = (val: string) => {
    if (val === "-") return "-";
    const parts = val.split(/([\+\-\*\/])/);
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

  useEffect(() => {
    if (defaultInput !== undefined) {
      const strVal = defaultInput.toString();
      setAmount(strVal);
      if (strVal.includes(".")) {
        setDecimalCount(strVal.split(".")[1].length);
      }
    }
  }, [defaultInput]);

  useEffect(() => {
    if (shouldFocusComment && commentInputRef.current) {
      const timer = setTimeout(() => {
        commentInputRef.current?.blur();
        commentInputRef.current?.focus();
        resetFocus();
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [shouldFocusComment]);

  const handleDone = () => {
    if (!isBudget && (!account?.id || !category?.id)) {
      let missing = "";
      if (!account?.id && !category?.id) missing = "account and category";
      else if (!account?.id) missing = "account";
      else if (!category?.id) missing = "category";

      Alert.alert("Error", `Invalid transaction. Missing ${missing}.`);
      return;
    }

    let finalValue = parseFloat(amount);
    if (isBudget && finalValue < 0) {
      finalValue = Math.abs(finalValue);
    }
    actionDone(finalValue, description);

    SheetManager.hide("new-transaction-sheet");
    SheetManager.hide("budget-sheet");
  };

  const handleDoEquation = (): string => {
    let numbers = amount.split(operator).map((x) => parseFloat(x));
    if (amount[0] === "-" && operator === "-") {
      numbers[1] *= -1;
      numbers = numbers.slice(1);
    }

    if (isNaN(numbers[1])) return "";

    let newAmount = 0;
    if (operator === "+") newAmount = numbers[0] + numbers[1];
    else if (operator === "-") newAmount = numbers[0] - numbers[1];
    else if (operator === "*") newAmount = numbers[0] * numbers[1];
    else if (operator === "/") newAmount = numbers[0] / numbers[1];

    newAmount = cleanMath(newAmount);

    const resultStr = newAmount.toString();
    if (resultStr.includes(".")) {
      setDecimalCount(resultStr.split(".")[1].length);
    } else {
      setDecimalCount(-1);
    }
    setDecimalCount2(-1);

    setOperator("");
    setDecimalCount2(-1);

    let formatted = isNaN(newAmount) ? "0" : formatAmount(newAmount);
    return formatted;
  };

  const handleSymbolClick = (symbol: string) => {
    let tempAmount: string = amount;

    if (amount === "0" && symbol === "-") {
      if (isBudget) return
      setAmount("-");
      return;
    }

    if (amount === "-" && symbol === "-") return;

    if (operator) {
      tempAmount = handleDoEquation();
      if (!tempAmount) {
        tempAmount = amount.substring(0, amount.length - 1);
      }
    }

    if (symbol === "=") {
      setAmount(tempAmount);
      setOperator("");
      return;
    }

    setAmount(tempAmount + symbol);
    setOperator(symbol);
  };

  const handleSelectCurrency = () => {
    console.log("SELECTING CURRENCY");
  };

  const handleNumberClick = (digit: string) => {
    if (digit === "." && decimalTarget >= 0) return;

    if (digit === "." && decimalTarget === -1) {
      setAmount(amount + digit);
      decimalAction(0);
      return;
    }

    if (amount === "0") {
      setAmount(digit);
      return;
    }

    if (decimalTarget >= 2) return;
    else if (decimalTarget !== -1 && decimalTarget <= 2)
      decimalAction(decimalTarget + 1);

    setAmount(amount + digit);
  };

  const handleBackspace = () => {
    if (amount === "0") return;
    const lastChar = amount[amount.length - 1];
    const newAmount = amount.slice(0, -1) || "0";

    if (MATH_SYMBOLS.includes(lastChar)) {
      setOperator("");
    } else {
      // Heal decimal state based on current operand
      const parts = newAmount.split(/[\+\-\*\/]/);
      const current = parts[parts.length - 1];
      if (!current.includes(".")) {
        decimalAction(-1);
      } else {
        decimalAction(current.split(".")[1].length);
      }
    }
    setAmount(newAmount);
  };

  const renderTile = (char: string) => {
    let bgColor = KEY_COLOR;
    const colorAccent = "rgba(69, 161, 51, 0.67)";
    let action = handleNumberClick;
    let keyText = <Text style={styles.keyText}>{char}</Text>;

    if (char === "=") {
      bgColor = colorAccent;
      if (operator) {
        action = handleSymbolClick;
      } else {
        keyText = <Check />;
        action = handleDone;
      }
    } else if (MATH_SYMBOLS.includes(char)) {
      action = handleSymbolClick;
    } else if (char === "backspace") {
      keyText = <Delete />;
      action = handleBackspace;
    } else if (char === "currency") {
      keyText = <Text style={styles.keyText}>P</Text>;
      action = handleSelectCurrency;
    }

    return (
      <View
        style={{
          flex: char === "=" ? 2 : 1,
          paddingBottom: 5,
        }}
      >
        <Pressable
          onPress={() => {
            action(char);
          }}
          style={({ pressed }) => [
            {
              backgroundColor: pressed ? "rgb(235, 235, 235)" : bgColor,
            },
            styles.key,
          ]}
        >
          {keyText}
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.amountArea}>
        <Text>{toTitleCase(inputTitle)}</Text>
        <Text style={styles.amountText} numberOfLines={1} ellipsizeMode="head">
          {formatDisplay(amount)}
        </Text>
        {withComments && (
          <TextInput
            ref={commentInputRef}
            style={styles.commentText}
            placeholder="Add Description..."
            value={description ?? ""}
            onChangeText={setDescription}
            disableFullscreenUI={true}
          />
        )}
      </View>
      <View style={styles.numpadArea}>
        <View style={styles.column}>
          {renderTile("/")}
          {renderTile("*")}
          {renderTile("-")}
        </View>
        <View style={styles.column}>
          {renderTile("1")}
          {renderTile("4")}
          {renderTile("7")}
          {renderTile("currency")}
        </View>
        <View style={styles.column}>
          {renderTile("2")}
          {renderTile("5")}
          {renderTile("8")}
          {renderTile("0")}
        </View>
        <View style={styles.column}>
          {renderTile("3")}
          {renderTile("6")}
          {renderTile("9")}
          {renderTile(".")}
        </View>
        <View style={styles.column}>
          {renderTile("backspace")}
          {renderTile("+")}
          {renderTile("=")}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "column",
    padding: 10,
    height: "100%",
    width: "100%",
  },
  amountArea: {
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
    // borderWidth: 2,
  },
  commentText: {
    color: "#4B5563",
    fontStyle: "italic",
    margin: 10
  },
  amountText: {
    wordWrap: "ellipsis",
    fontSize: 40,
    fontWeight: "500",
  },
  numpadArea: {
    flex: 1,
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  column: { flex: 1 },
  key: {
    textAlign: "center",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    borderColor: "#E0E0E0",
    borderRadius: 9,
    width: "100%",
  },
  keyText: {
    fontSize: 25,
  },
  keyDone: {
    backgroundColor: "green",
  },
});

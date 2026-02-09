import { numpadStyles } from "@/assets/styles/numpadStyles";
import { CURRENCY } from "@/constants/General";
import { cleanMath } from "@/helper/mathUtil";
import useTransactionStore from "@/helper/store/useTransactionStore";
import { useSheetActions } from "@/hooks/useSheetAction";
import {
  ChartPie,
  Check,
  Delete,
  Divide,
  Minus,
  Plus,
  X,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const MATH_SYMBOLS = ["+", "-", "*", "/"];
const KEY_COLOR = "#F8FAFC";
const OP_COLOR = "#F1F5F9";
const ACCENT_GREEN = "#38923b";

export default function NumberPad({
  actionDone,
  defaultInput = 0,
  withComments = true,
}: {
  actionDone: Function;
  defaultInput?: number;
  withComments?: boolean;
}) {
  const [amount, setAmount] = useState(defaultInput.toString());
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
  const {openBudgetPlanSelection} = useSheetActions();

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
  }, [shouldFocusComment, resetFocus]);

  const handleDone = () => {
    if (!account?.id || !category?.id) {
      let missing = "";
      if (!account?.id && !category?.id) missing = "account and category";
      else if (!account?.id) missing = "account";
      else if (!category?.id) missing = "category";

      Alert.alert("Error", `Invalid transaction. Missing ${missing}.`);
      return;
    }

    let finalValue = parseFloat(amount);
    actionDone(finalValue, description);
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
    setDecimalCount(
      resultStr.includes(".") ? resultStr.split(".")[1].length : -1,
    );
    setOperator("");
    setDecimalCount2(-1);

    return isNaN(newAmount) ? "0" : resultStr;
  };

  const handleSymbolClick = (symbol: string) => {
    if (amount === "-" && symbol === "=") return setAmount("0");
    if (amount === "0" && symbol === "-") return setAmount("-");
    else if (amount === "-" && symbol === "-") return setAmount("-");

    let tempAmount: string = amount;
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
    if (decimalTarget !== -1) decimalAction(decimalTarget + 1);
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
    let action: any = handleNumberClick;
    let content: any = <Text style={numpadStyles.keyText}>{char}</Text>;
    let iconColor = "#475569";

    if (char === "=") {
      bgColor = ACCENT_GREEN;
      if (operator) {
        action = () => handleSymbolClick("=");
        content = (
          <Text style={[numpadStyles.keyText, { color: "white" }]}>=</Text>
        );
      } else {
        content = <Check color="white" strokeWidth={1} size={28} />;
        action = handleDone;
      }
    } else if (MATH_SYMBOLS.includes(char)) {
      bgColor = OP_COLOR;
      action = () => handleSymbolClick(char);
      if (char === "/")
        content = <Divide size={22} strokeWidth={1} color={iconColor} />;
      if (char === "*")
        content = <X size={22} strokeWidth={1} color={iconColor} />;
      if (char === "-")
        content = <Minus size={22} strokeWidth={1} color={iconColor} />;
      if (char === "+")
        content = <Plus size={22} strokeWidth={1} color={iconColor} />;
    } else if (char === "backspace") {
      bgColor = OP_COLOR;
      content = <Delete size={22} strokeWidth={1} color={iconColor} />;
      action = handleBackspace;
    } else if (char === "currency") {
      content = (
        <Text style={[numpadStyles.keyText, numpadStyles.disabledKey]}>₱</Text>
      );
      action = () => handleSelectCurrency();
    } else if (char === "plan") {
      bgColor = OP_COLOR;
      content = <ChartPie size={22} strokeWidth={1} color={iconColor} />;
      action = () => openBudgetPlanSelection();
    }

    return (
      <View style={{ flex: char === "=" ? 2 : 1, padding: 4 }}>
        <Pressable
          onPress={() => {
            action(char);
          }}
          style={({ pressed }) => [
            styles.key,
            {
              backgroundColor: pressed ? "#E2E8F0" : bgColor,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          {content}
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={numpadStyles.displayArea}>
        <View style={numpadStyles.masterAmountContainer}>
          <View style={numpadStyles.historyWrapper}>
            {operator ? (
              <Text style={numpadStyles.historyText}>
                {(() => {
                  const opIndex = amount.indexOf(operator, 1);

                  const firstOperand =
                    opIndex !== -1 ? amount.substring(0, opIndex) : amount;

                  return formatDisplay(firstOperand);
                })()}{" "}
                {operator}
              </Text>
            ) : null}
          </View>
          <View style={numpadStyles.amountHeightLock}>
            <Text
              style={numpadStyles.amountText}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.4}
              allowFontScaling={false}
            >
              {operator
                ? formatDisplay(
                    amount.substring(amount.lastIndexOf(operator) + 1) || "0",
                  )
                : formatDisplay(amount)}
              <Text style={numpadStyles.currencySuffix}> {CURRENCY}</Text>
            </Text>
          </View>
        </View>

        {withComments && (
          <TextInput
            ref={commentInputRef}
            style={styles.commentText}
            placeholder="Add Description..."
            placeholderTextColor="#CBD5E1"
            value={description ?? ""}
            onChangeText={setDescription}
          />
        )}
      </View>

      <View style={styles.numpadArea}>
        <View style={styles.column}>
          {renderTile("/")}
          {renderTile("*")}
          {renderTile("-")}
          {renderTile("plan")}
        </View>
        <View style={styles.column}>
          {renderTile("7")}
          {renderTile("4")}
          {renderTile("1")}
          {renderTile("currency")}
        </View>
        <View style={styles.column}>
          {renderTile("8")}
          {renderTile("5")}
          {renderTile("2")}
          {renderTile("0")}
        </View>
        <View style={styles.column}>
          {renderTile("9")}
          {renderTile("6")}
          {renderTile("3")}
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
    width: "100%",
    paddingHorizontal: 12,
  },
  commentText: {
    color: "#64748B",
    fontSize: 15,
    textAlign: "center",
    width: "100%",
  },
  numpadArea: {
    flexDirection: "row",
    height: 320,
    width: "100%",
  },
  column: {
    flex: 1,
  },
  key: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.02)",
  },
});

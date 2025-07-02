import { formatAmount } from "@/helper/textUtil";
import { decimal } from "drizzle-orm/gel-core";
import { renderToImageAsync } from "expo-font";
import { getPathWithConventionsCollapsed } from "expo-router/build/fork/getPathFromState-forks";
import { Check, Delete } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
} from "react-native";

// function isDigit(char: string) {
//   const asciiValue = char.charCodeAt(0);
//   return asciiValue >= 48 && asciiValue <= 57;
// }

const MATH_SYMBOLS = ["+", "-", "*", "/"];
export default function NumberPad() {
  const [amount, setAmount] = useState("0");
  const [decimalCount, setDecimalCount] = useState(-1);
  const [decimalCount2, setDecimalCount2] = useState(-1);
  const [operator, setOperator] = useState("");

  const decimalTarget = !operator ? decimalCount : decimalCount2;
  const decimalAction = !operator ? setDecimalCount : setDecimalCount2;

  const handleDone = () => {
    console.log("DONE ADD TRANSACTION OR WHATEVER");
  };

  const handleDoEquation = (): string => {
    let numbers = amount.split(operator).map((x) => parseFloat(x));
    if (amount[0] === '-' && operator === '-') {
      numbers[1] *= -1
      numbers = numbers.slice(1)
    }

    if (isNaN(numbers[1])) {
      return "";
    }

    let newAmount = 0;
    if (operator === "+") {
      newAmount = numbers[0] + numbers[1];
    } else if (operator === "-") {
      newAmount = numbers[0] - numbers[1];
    } else if (operator === "*") {
      newAmount = numbers[0] * numbers[1];
    } else if (operator === "/") {
      newAmount = numbers[0] / numbers[1];
    }

    if (Number.isInteger(newAmount)) {
      setDecimalCount(-1);
    } else {
      setDecimalCount(2);
    }

    setOperator("");
    setDecimalCount2(-1);
    let formatted = isNaN(newAmount) ? "0" : formatAmount(newAmount);
    return formatted;
  };

  const handleSymbolClick = (symbol: string) => {
    let tempAmount: string = amount;

    if (amount === "0" && symbol === "-") {
      setAmount("-");
      return;
    }

    if (amount === "-" && symbol === "-") {
      return
    }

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

  const handleNumberClick = (digit: string) => {
    // let action = setAmount;
    // let variable = amount;

    // if (operator) {
    //   action = setOperand;
    //   variable = operand;
    // }

    if (digit === "." && decimalTarget >= 0) {
      return;
    }

    if (digit === "." && decimalTarget === -1) {
      setAmount(amount + digit);
      decimalAction(0);
      return;
    }

    if (amount === "0") {
      setAmount(digit);
      setAmount(digit);
      return;
    }

    if (decimalTarget >= 2) {
      return;
    } else if (decimalTarget !== -1 && decimalTarget <= 2) {
      decimalAction(decimalTarget + 1);
    }

    setAmount(amount + digit);
  };

  const handleBackspace = () => {
    if (amount === "0") {
      return;
    }
    let newAmount = amount.substring(0, amount.length - 1);

    if (newAmount === "") {
      newAmount = "0";
    }

    if (MATH_SYMBOLS.includes(amount[amount.length - 1])) {
      setOperator("");
    }

    if (decimalTarget >= 0) {
      decimalAction(decimalTarget - 1);
    }

    setAmount(newAmount);
  };

  const renderTile = (char: string) => {
    let bgColor = "white";
    let action = handleNumberClick;
    let keyText = <Text style={styles.keyText}>{char}</Text>;

    if (char === "=") {
      bgColor = "rgba(69, 161, 51, 0.67)";
      if (operator) {
        keyText = <Text style={styles.keyText}>=</Text>;
        action = handleSymbolClick;
      } else {
        keyText = <Check />;
        action = handleDone;
      }
    } else if (MATH_SYMBOLS.includes(char)) {
      action = handleSymbolClick;
    }

    if (char === "backspace") {
      action = handleBackspace;
      keyText = <Delete />;
    }

    return (
      <Pressable
        onPress={() => {
          action(char);
        }}
        style={({ pressed }) => [
          {
            backgroundColor: pressed ? "rgb(210, 230, 255)" : bgColor,
          },
          styles.key,
        ]}
      >
        {keyText}
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.amountArea}>
        <Text>Expense</Text>
        <Text style={styles.amountText} numberOfLines={1} ellipsizeMode="head">
          {amount}
        </Text>
        <TextInput
          style={styles.commentText}
          placeholder="Add Comment..."
        ></TextInput>
      </View>
      <View style={styles.numpadArea}>
        <View style={styles.column}>
          {renderTile("/")}
          {renderTile("*")}
          {renderTile("-")}
        </View>
        <View style={styles.column}>
          {renderTile("7")}
          {renderTile("4")}
          {renderTile("1")}
          {renderTile("P")}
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
    padding: 10,
    margin: 10,
  },
  amountText: {
    wordWrap: "ellipsis",
    fontSize: 35,
    fontWeight: "600",
  },
  numpadArea: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  column: { flexGrow: 1, gap: 5 },
  key: {
    textAlign: "center",
    alignItems: "center",
    justifyContent: "center",
    flexGrow: 1,
    borderColor: "gray",
    borderWidth: 1,
    borderRadius: 13,
  },
  keyText: {
    fontSize: 25,
  },
  keyDone: {
    backgroundColor: "green",
  },
});

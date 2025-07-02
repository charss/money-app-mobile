import { StyleSheet, Text, View } from "react-native";
import ActionSheet from "react-native-actions-sheet";
import NumberPad from "../NumberPad";

export default function NewTransactionSheet() {
  return (
    <ActionSheet
      containerStyle={{
        height: "80%",
      }}
      gestureEnabled={true}
      indicatorStyle={{
        width: 0,
        display: "none",
      }}
    >
      <View style={styles.container}>
        <View style={styles.topArea}>
          <View style={styles.leftSide}>
            <Text>LEFT SIDE</Text>
          </View>
          <View style={styles.rightSide}>
            <Text>RIGHT SIDE HELLO</Text>
          </View>
        </View>
        <NumberPad />
      </View>
    </ActionSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    // paddingHorizontal: 12,
    alignItems: "center",
    // justifyContent: "center",
    // backgroundColor: "green",
    borderColor: "black",
    height: "100%",
    // borderWidth: 1,
  },
  topArea: {
    flexDirection: "row",
    // justifyContent: "space-between",
    // width: "100%",
  },
  leftSide: {
    flex: 1,
    backgroundColor: "red",
    padding: 20,
    // height: 20,
    alignItems: "center",
  },
  rightSide: {
    // flex: 1,
    backgroundColor: "green",
    padding: 20,
    alignItems: "center",
  },
  accounts: {
    marginBottom: 10,
  },
  accountName: {
    fontSize: 18,
  },
  typeTitle: {
    marginBottom: 5,
  },
  amountArea: {
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  amountText: {
    fontSize: 40,
    fontWeight: "600",
  },
  keyPad: {
    flex: 3,
    backgroundColor: "blue",
    width: "100%",
  },
});

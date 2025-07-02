import { Link } from "expo-router";
import { Text, View } from "react-native";
import ActionSheet, { SheetManager } from "react-native-actions-sheet";

export default function ExampleSheet() {
  return (
    <ActionSheet
      gestureEnabled={true}
      indicatorStyle={{
        width: 100,
      }}
    >
      <View
        style={{
          paddingHorizontal: 12,
          height: 200,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            color: "black",
            fontSize: 30,
            textAlign: "center",
          }}
        >
          Hello, swipe me up and down!
        </Text>

        <Link
          href="../modal"
          onPress={async () => {
            console.log("DOING THIS");
            SheetManager.hide("example-sheet");
          }}
        >
          TESTING
        </Link>
      </View>
    </ActionSheet>
  );
}

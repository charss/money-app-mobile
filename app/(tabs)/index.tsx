import { Redirect } from "expo-router";
import { View, Text } from "react-native";

export default function Index() {
  return <Redirect href="/category" />;
  // return (
  //   <View>
  //     <Text>Home Screen</Text>
  //   </View>
  // );
}

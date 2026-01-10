import { StyleSheet, Text, View } from "react-native";

export default function friend() {
  return (
    <View style={styles.parent}>
      <Text>FRIENDS HERE</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  parent: {
    flex: 1,
  },
});

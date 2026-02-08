import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  SafeAreaView,
} from "react-native";

export default function Valentine() {
  const [noCount, setNoCount] = useState(0);
  const [yesPressed, setYesPressed] = useState(false);

  const yesButtonSize = noCount * 20 + 130;
  const fontSize = noCount * 2 + 18;

  const phrases = [
    "No",
    "Are you sure?",
    "Really sure??",
    "Think again!",
    "Last chance!",
    "Surely not?",
    "You might regret this!",
    "Give it another thought!",
    "Are you absolutely sure?",
    "This could be a mistake!",
    "Have a heart!",
    "Don't be so cold!",
    "Change of heart?",
    "Wouldn't you reconsider?",
    "Is that your final answer?",
    "You're breaking my heart ;(",
  ];

  const getNoButtonText = () => phrases[Math.min(noCount, phrases.length - 1)];

  if (yesPressed) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Image
            source={require("../../../assets/happy-dance.gif")}
            style={styles.image}
          />
          <Text style={styles.headerText}>Ok Yay!!! ❤️</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require("../../../assets/asking-cat.gif")}
          style={styles.image}
        />
        <Text style={styles.headerText}>
          Will you be my Valentine? {"\n"}🌹
        </Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.yesButton,
              {
                width: yesButtonSize,
                height: Math.max(55, yesButtonSize / 2.5),
              },
            ]}
            onPress={() => setYesPressed(true)}
          >
            <Text style={[styles.buttonText, { fontSize }]}>Yes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.noButton}
            onPress={() => setNoCount(noCount + 1)}
          >
            <Text style={styles.buttonText}>{getNoButtonText()}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF5F5",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  image: {
    width: 250,
    height: 250,
    resizeMode: "contain",
  },
  headerText: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    color: "#D63384",
    marginVertical: 30,
    lineHeight: 40,
  },
  buttonContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 15,
  },
  yesButton: {
    backgroundColor: "#67B05C",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  noButton: {
    backgroundColor: "#E35B4D",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    minWidth: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});

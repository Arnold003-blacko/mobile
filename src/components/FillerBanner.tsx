// src/components/FillerBanner.tsx
import React from "react";
import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
} from "react-native";

export default function FillerBanner() {
  return (
    <View style={styles.wrapper}>
      <ImageBackground
        source={require("../../assets/backdrop.png")}
        style={styles.image}
        imageStyle={styles.imageStyle}
      >
        {/* Soft overlay */}
        <View style={styles.overlay} />

        {/* Text content */}
        <View style={styles.textContainer}>
          <Text style={styles.text}>
              At Etosha Gardens, we walk beside you in this tender moment.  
  Whether you are close to home or living abroad, you can make this
  arrangement with ease and peace of mind — creating a lasting space
  of love, memory, and rest.
          </Text>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 24,
  },
  image: {
    height: 180,
    justifyContent: "flex-end",
  },
  imageStyle: {
    borderRadius: 24,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.28)",
    borderRadius: 24,
  },
  textContainer: {
    padding: 20,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
    color: "rgba(255,255,255,0.95)",
    fontWeight: "400",
  },
});

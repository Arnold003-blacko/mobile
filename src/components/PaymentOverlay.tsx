// src/components/PaymentOverlay.tsx
import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

type Props = {
  title?: string;
  subtitle?: string;
};

export default function PaymentOverlay({
  title = "Processing your payment",
  subtitle = "Please wait a moment.",
}: Props) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.06,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulse]);

  return (
    <View style={styles.overlay}>
      <Animated.View style={{ transform: [{ scale: pulse }] }}>
        <LinearGradient
          colors={["#2563EB", "#60A5FA"]}
          style={styles.orb}
        />
      </Animated.View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(248,250,255,0.96)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  orb: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginBottom: 28,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0F172A",
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: "#64748B",
  },
});

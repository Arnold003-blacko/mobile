// src/components/PlanCard.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";

export default function PlanCard({
  plan,
  selected,
  recommended,
  onPress,
}: {
  plan: any;
  selected: boolean;
  recommended: boolean;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const [previewAge, setPreviewAge] =
    useState<"under60" | "over60">("under60");

  const isLongTerm =
    plan.months === 120 || // 10 years
    plan.months === 180 || // 15 years
    plan.months === 240;   // 20 years

  /* 🔒 Lock age for long-term plans */
  useEffect(() => {
    if (isLongTerm) {
      setPreviewAge("under60");
    }
  }, [isLongTerm]);

  const price = plan.prices[previewAge];

  /* ───────── Selection animation ───────── */
  useEffect(() => {
    Animated.spring(scale, {
      toValue: selected ? 1.03 : 1,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, [selected]);

  /* ───────── Press ───────── */
  const handlePress = () => {
    Haptics.impactAsync(
      Haptics.ImpactFeedbackStyle.Light
    );
    onPress();
  };

  const handleAgeToggle = (
    age: "under60" | "over60"
  ) => {
    setPreviewAge(age);
    Haptics.selectionAsync();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={handlePress}
      style={styles.wrapper}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <LinearGradient
          colors={
            selected
              ? ["#E6F4FF", "#F5FBFF"]
              : ["#FAFDFF", "#FFFFFF"]
          }
          style={styles.card}
        >
          {recommended && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                Recommended
              </Text>
            </View>
          )}

          <Text style={styles.title}>
            {plan.name}
          </Text>

          <Text style={styles.subtitle}>
            Spread gently over {plan.months} months
          </Text>

          {/* Age toggle ONLY for non-long-term plans */}
          {!isLongTerm && (
            <View style={styles.toggle}>
              {(["under60", "over60"] as const).map(
                (age) => (
                  <TouchableOpacity
                    key={age}
                    onPress={() =>
                      handleAgeToggle(age)
                    }
                    style={[
                      styles.toggleBtn,
                      previewAge === age &&
                        styles.toggleActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.toggleText,
                        previewAge === age &&
                          styles.toggleTextActive,
                      ]}
                    >
                      {age === "under60"
                        ? "Under 60"
                        : "60 & Above"}
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>
          )}

          <View style={styles.priceBlock}>
            <Text style={styles.price}>
              {plan.currency} {price} / month
            </Text>
          </View>

          {isLongTerm && (
            <View style={styles.restrictionRow}>
              <Ionicons
                name="lock-closed-outline"
                size={14}
                color="#64748B"
                style={{ marginRight: 6 }}
              />
              <Ionicons
                name="information-circle-outline"
                size={14}
                color="#64748B"
                style={{ marginRight: 6 }}
              />
              <Text style={styles.restrictionText}>
                Long-term plans for above 60 are arranged through
                application.
              </Text>
            </View>
          )}

          <Text style={styles.comfort}>
            A calm, manageable way to plan ahead.
          </Text>

          {selected && (
            <Text style={styles.selectedText}>
              Selected
            </Text>
          )}
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
}

/* ───────── STYLES ───────── */

const styles = StyleSheet.create({
  wrapper: { marginRight: 18 },
  card: {
    borderRadius: 28,
    padding: 22,
    minHeight: 320,
    shadowColor: "#38BDF8",
    shadowOpacity: 0.18,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 18 },
    elevation: 9,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#0EA5E9",
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
    marginBottom: 12,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  title: {
    fontSize: 19,
    fontWeight: "600",
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
    marginBottom: 16,
  },
  toggle: {
    flexDirection: "row",
    backgroundColor: "#E0F2FE",
    borderRadius: 18,
    padding: 4,
    marginBottom: 16,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: "center",
    borderRadius: 14,
  },
  toggleActive: { backgroundColor: "#FFFFFF" },
  toggleText: { fontSize: 12, color: "#64748B" },
  toggleTextActive: {
    color: "#0284C7",
    fontWeight: "600",
  },
  priceBlock: {
    alignItems: "center",
    marginBottom: 10,
  },
  price: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0369A1",
  },
  restrictionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    paddingHorizontal: 6,
  },
  restrictionText: {
    fontSize: 12,
    color: "#64748B",
    lineHeight: 16,
    textAlign: "center",
  },
  comfort: {
    textAlign: "center",
    fontSize: 12,
    color: "#64748B",
    lineHeight: 16,
  },
  selectedText: {
    marginTop: 14,
    textAlign: "center",
    fontSize: 13,
    color: "#0284C7",
    fontWeight: "600",
  },
});

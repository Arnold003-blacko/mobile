// components/IOSBackButton.tsx
import React from "react";
import { TouchableOpacity, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

type Props = {
  onPress?: () => void;
  color?: string;
};

/**
 * iOS-style back button component.
 * Shows a chevron-left arrow that matches iOS navigation patterns.
 * Used on all screens except when processing payments.
 */
export default function IOSBackButton({ onPress, color = "#007AFF" }: Props) {
  const navigation = useNavigation();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      navigation.goBack();
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={styles.container}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Ionicons name="chevron-back" size={28} color={color} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 4,
    marginLeft: Platform.OS === "ios" ? -8 : 0,
  },
});
import React, { useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

type Props = {
  productId: string; // ✅ ADD THIS
  name: string;
  price: string;
  description: string;
  imageUrl: string;
};

export default function SerenityCard({
  productId,
  name,
  price,
  description,
  imageUrl,
}: Props) {
  const navigation = useNavigation<any>(); // keep simple for now
  const imageOpacity = useRef(new Animated.Value(0)).current;

  const onImageLoad = () => {
    Animated.timing(imageOpacity, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    }).start();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      style={styles.card}
      onPress={() =>
        navigation.navigate("PaymentType", {
          productId, // ✅ THIS FIXES THE CRASH
        })
      }
    >
      {/* Image with fade-in */}
      <Animated.Image
        source={{ uri: imageUrl }}
        style={[styles.image, { opacity: imageOpacity }]}
        resizeMode="cover"
        onLoad={onImageLoad}
      />

      {/* Soft overlay */}
      <View style={styles.overlay} />

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.title}>{name}</Text>

        {!!description && (
          <Text style={styles.description} numberOfLines={2}>
            {description}
          </Text>
        )}

        {!!price && <Text style={styles.price}>{price}</Text>}
      </View>
    </TouchableOpacity>
  );
}

/* ───────── STYLES ───────── */
const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 26,
    overflow: "hidden",
    backgroundColor: "#F3F4F6",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },

  image: {
    ...StyleSheet.absoluteFillObject,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.15)",
  },

  content: {
    position: "absolute",
    bottom: 22,
    left: 22,
    right: 22,
  },

  title: {
    fontSize: 18,
    fontWeight: "500",
    color: "#FFFFFF",
    marginBottom: 6,
  },

  description: {
    fontSize: 13,
    color: "rgba(255,255,255,0.85)",
    lineHeight: 18,
    marginBottom: 10,
  },

  price: {
    fontSize: 14,
    color: "#FFFFFF",
    opacity: 0.9,
  },
});

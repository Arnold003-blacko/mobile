// components/AppHeader.tsx
import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = {
  onLiveSupportPress?: () => void; // optional now
};

export default function AppHeader({ onLiveSupportPress }: Props) {
  const handleWhatsAppPress = async () => {
    const phoneNumber = "263773783953"; // no +, no spaces
    const message =
      "Hello Etosha, referred from the Etosha App. I want to make an inquiry on...";

    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
      message
    )}`;

    const supported = await Linking.canOpenURL(url);

    if (!supported) {
      Alert.alert(
        "WhatsApp not installed",
        "Please install WhatsApp to contact support."
      );
      return;
    }

    await Linking.openURL(url);
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <View style={styles.wrapper}>
        <View style={styles.card}>
          <Image
            source={require("../../assets/etosha_logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.textContainer}>
            <Text style={styles.title}>Etosha Gardens</Text>
            <Text style={styles.subtitle}>Memorials & Legacy</Text>
          </View>

          <TouchableOpacity
            onPress={handleWhatsAppPress}
            style={styles.chatButton}
          >
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={22}
              color="#003F7F"
            />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: "#F9FAFC",
  },
  wrapper: {
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: "#F9FAFC",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  logo: {
    width: 44,
    height: 44,
  },
  textContainer: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#003F7F",
  },
  subtitle: {
    marginTop: 2,
    fontSize: 13,
    color: "rgba(0,63,127,0.6)",
  },
  chatButton: {
    padding: 8,
    backgroundColor: "#E6F0FA",
    borderRadius: 14,
  },
});
